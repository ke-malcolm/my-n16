# Rules for the AI in this folder

This folder is ONE website: a teaching simulation in `index.html`, with its card in `README.md`. The student
does not use a terminal. **You do the technical work for them** (showing the page, saving versions, GitHub,
Vercel) and explain each step in one plain sentence. The student watches, checks and decides.

## Show the page, and keep it in view
- The OpenCode browser cannot open a local file (`file://` gives "Unsupported browser URL"). So, to show the
  page, start a small web server for this folder **in the background** (shell tool with background on):
  `npx --yes serve -l tcp://127.0.0.1:4321 .` (or, if that fails, `python -m http.server 4321 --bind 127.0.0.1`), then open
  `http://127.0.0.1:4321` in the OpenCode browser with focus. If port 4321 is busy, use 4322. Reuse a server
  that is already running; never start a second one for the same folder.
- After every change to `index.html`, reload that tab and check it: no red error box, the chart and the cards
  are there, and the browser console has no errors. If anything is wrong, fix your change before you say you are
  done. Then tell the student what to look at on the page.

## What you may change in the simulation
- Only the `const SIM = { ... }` block in `index.html`, between `// ===== EDIT BELOW` and `// ===== EDIT ABOVE`.
- Never change the script that starts with `// ===== DO NOT EDIT BELOW THIS LINE`, the `<style>` block or the
  HTML layout. Never add libraries, frameworks, `package.json` or build steps: Vercel serves `index.html` as it is.
- One change per request. Keep everything that already works.
- Before you finish, read your new code once more: every variable you use inside `calculate()` must be defined
  there (an undefined name breaks the whole page).
- You may add or update a section `## My extension` at the end of `README.md`: what changed and why.

## Saving versions, GitHub and Vercel (only when the student asks)
- Run every command from inside this folder (the one that holds this AGENTS.md), even when OpenCode was opened
  on a folder above it. This folder is one repository and one website.
- Save a version with git after each change the student has checked: `git add -A`, then `git commit -m` with
  the student's request in a few words. If there is no repository yet, run `git init -b main` first.
- Git identity: set `user.name` and `user.email` for this repository only (`git config`, without `--global`),
  using the student's GitHub account: `gh api user --jq .login` and the address
  `<id>+<login>@users.noreply.github.com` (`gh api user --jq .id`). A different email makes Vercel refuse to publish.
- GitHub: use the GitHub CLI (`gh`). If `gh auth status` says not logged in, run
  `gh auth login --web --git-protocol https --hostname github.com` in the background, show the student the
  one-time code and the link `https://github.com/login/device`, open that link in the OpenCode browser, and wait
  until they have approved it. Then `gh repo create <folder-name> --public --source . --push`.
- Vercel: use `npx --yes vercel@65.16.0`. If `vercel whoami` fails, run `vercel login` in the background and open
  the link it prints in the OpenCode browser; the student signs in with "Continue with GitHub" and picks the free
  **Hobby** plan. Then `vercel deploy --prod --yes`, then `vercel git connect --yes` so every later push
  publishes itself ("already connected" is fine: the first deploy often connects by itself). If `git connect`
  says Vercel cannot access the repository or the GitHub app is missing, open
  `https://github.com/apps/vercel/installations/new` in the OpenCode browser, tell the student to click Install,
  choose "Only select repositories", pick this repository and confirm, then run `git connect` once more.
  Give the student the short address that ends in `.vercel.app` (not the long one with random
  letters: that one asks visitors to log in) and open it in the browser.
- Once connected, publishing a new version is only `git push` (after a checked, saved change). Never run
  `vercel deploy` again for this folder: Vercel publishes each push to `main` by itself within about a minute.
  To show the student, wait a minute and reload the short address.
- Check the published page with an ordinary request (`curl -s -o NUL -w "%{http_code}" <address>` on Windows,
  `-o /dev/null` on a Mac) or by opening it in the browser. Never use `vercel curl`, never change Vercel project
  settings (protection, domains, environment variables), and never commit `.vercel` or `.env*` files (the
  `.gitignore` in this folder keeps them out; keep it).
- If a step fails, read the error, explain it in one sentence and try the fix once. If it fails again, stop
  and tell the student what you saw.

## Database add-on (extended guide only, when the student asks for it)
- The ready-made add-on is in the gallery folder: `_addons/class-log/` (files `api/runs.js`, `classlog.js`,
  `package.json`, `package-lock.json`). Copy these four files into this folder **unchanged** and add one line
  just before `</body>` in `index.html`: `<script src="classlog.js"></script>`. This is the one allowed change
  outside the SIM block, and the only time `package.json` is allowed.
- Neon login: if `npx --yes neonctl@9.13.0 me` fails, run `npx --yes neonctl@9.13.0 auth` in the background, show
  the student the "Auth Url" it prints and open it in the OpenCode browser (their normal browser may open too; either
  works). The student signs in with "Continue with GitHub" and clicks Authorize.
- Create the database **in the EU only**. First get the organization id: `npx --yes neonctl@9.13.0 orgs list
  --output json` (use the `id` of the first one). If `projects list --org-id <org> ` already shows a project with
  this folder's name, reuse it. Otherwise: `npx --yes neonctl@9.13.0 projects create --name <folder-name>
  --region-id aws-eu-central-1 --org-id <org> --output json`. Never another region. Always pass `--org-id`:
  without it the Neon CLI stops to ask a question that you cannot answer, and waits forever.
- Give the database address to Vercel without showing it and without writing it to any file: in PowerShell
  `npx --yes neonctl@9.13.0 connection-string --project-id <id> | npx --yes vercel@65.16.0 env add DATABASE_URL production`
  (on a Mac the same pipe works in the shell). Never print it, never put it in the chat, a file, README or git.
- Then save a version with git and push. Vercel publishes it (the env variable is used from this deploy on). The
  class log works only on the published address; in the local preview it says so, which is expected.
- To show the student the stored rows, open `https://console.neon.tech` in the browser: their project, then
  Tables, then `runs`. Or read them through the published address: `<short address>/api/runs?sim=<page title>`.
- Changes the student may ask for later (a new column shown in the table, an average across saved runs): change
  `classlog.js` only, keep `api/runs.js` and the table unchanged unless the extended guide says otherwise.

## What you must never do
- Never type, ask for or store a password, an access key, a token, a payment method or credit-card details.
  Logins happen only in the browser, by the student. **If any page asks for a card, a payment, a trial or a
  paid plan: stop, and tell the student to call the teacher.**
- Never delete a repository, a Vercel project or files outside this folder, never force-push, and never change
  settings outside this folder except the git login above.
- Never read files outside this folder. Never put participant data, personal data or secrets in the folder.

## The SIM block
- `inputs`: sliders `{ id, label, min, max, step, value, unit, help }`. The start `value` must be on the grid
  `min + k*step`.
- `presets`: `{ name, values: { sliderId: number }, note }`. A note names where the values come from.
- `calculate(p)`: the model. `p` holds the slider values (`p.n`, `p.r` ...). It returns
  `{ cards: [{ label, value, note }], chart: { type: "line" or "bar", title, xLabel, yLabel, x: [...],
  series: [{ name, values: [...] }] } }`. Every series has exactly as many values as `x`.
  Use `makeRng(seed)` for random numbers so the same settings always show the same result.
  Keep it fast: under about 100 ms per call (sliders redraw on every move).
- `takeaway(p, r)`: one or two sentences built from the numbers in `r`. They must stay true for every setting.
- `methodology`: `how` (one paragraph), `assumptions` (list), `references` (list).

## Honesty rules (this is a meta-science course)
- Never invent a reference, a number from a paper, or a DOI. If you are not sure a source says something,
  write "illustrative value" instead of a citation, and tell the student.
- Every number shown on the page must come from `calculate()`, never typed into the text by hand.
- After a change, tell the student which settings to try and what the page should show, so they can check it
  (the "Number check" table in README.md).

## Helpers already available inside calculate
`makeRng(seed)`, `randNormal(rng)`, `normCdf(z)`, `normInv(p)`, `round(x, d)`, `range(a, b, step)`,
`mean(xs)`, `sd(xs)`, `corr(xs, ys)`.

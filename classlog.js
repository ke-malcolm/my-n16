// Class log panel: "Save this run" stores the current settings and cards in the database (via /api/runs),
// and the table lists the latest saved runs, with a button to load each one back onto the sliders.
// Works with every simulation of this course: it only reads SIM, state and render() from the page engine.
(function () {
  if (typeof SIM === "undefined" || typeof state === "undefined" || typeof render !== "function") return;
  const simId = (SIM.meta && SIM.meta.title) || location.pathname;
  const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const box = document.createElement("section");
  box.className = "panel"; box.id = "classlog"; box.style.marginTop = "16px";
  box.innerHTML = `<h2>Class log: saved runs (database)</h2>
    <p class="help">Saves these settings and the numbers on the cards in your Neon database, so you and others can
    compare runs. <b>Do not type your real name or anything personal</b>: everyone with the address can read it.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <input id="clNick" maxlength="30" placeholder="nickname (not your real name)" style="flex:1 1 160px;padding:6px">
      <input id="clNote" maxlength="200" placeholder="your prediction or comment" style="flex:3 1 260px;padding:6px">
      <button id="clSave" class="reset" style="position:static">Save this run</button>
    </div>
    <div id="clStatus" class="help" style="margin:8px 0"></div>
    <div style="overflow-x:auto"><table id="clTable" style="width:100%;border-collapse:collapse;font-size:13px"></table></div>`;
  const anchor = document.getElementById("takeaway");
  (anchor && anchor.parentElement ? anchor.parentElement : document.body).appendChild(box);
  const $c = id => document.getElementById(id);
  const status = t => { $c("clStatus").textContent = t; };
  let rows = [];

  function apply(settings) {
    SIM.inputs.forEach(inp => { if (settings[inp.id] !== undefined) state[inp.id] = Number(settings[inp.id]); });
    document.querySelectorAll(".input").forEach(el => { el.querySelector("input").value = state[el.dataset.id]; });
    render(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function draw() {
    if (!rows.length) { $c("clTable").innerHTML = ""; return; }
    const th = 'style="text-align:left;border-bottom:1px solid #ccc;padding:4px"', td = 'style="border-bottom:1px solid #eee;padding:4px;vertical-align:top"';
    $c("clTable").innerHTML = `<tr><th ${th}>When</th><th ${th}>Who</th><th ${th}>Settings</th><th ${th}>Cards</th><th ${th}>Note</th><th ${th}></th></tr>` +
      rows.map((r, i) => `<tr><td ${td}>${e(new Date(r.created_at).toLocaleString())}</td><td ${td}>${e(r.nickname || "-")}</td>
        <td ${td}>${e(Object.entries(r.settings).map(([k, v]) => k + "=" + v).join(", "))}</td>
        <td ${td}>${e((r.results || []).map(c => c.label + ": " + c.value).join("; "))}</td>
        <td ${td}>${e(r.note || "")}</td><td ${td}><button data-i="${i}" class="clLoad">Load</button></td></tr>`).join("");
    document.querySelectorAll(".clLoad").forEach(b => b.addEventListener("click", () => apply(rows[b.dataset.i].settings)));
  }
  async function call(opts) {
    let res;
    try { res = await fetch("/api/runs" + (opts ? "" : "?sim=" + encodeURIComponent(simId)), opts); }
    catch (err) { throw new Error("NOAPI"); }   // no server at all (e.g. the page opened as a file)
    const type = res.headers.get("content-type") || "";
    if (!type.includes("json")) throw new Error("NOAPI");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || ("HTTP " + res.status));
    return data;
  }
  function explain(err) {
    status(err.message === "NOAPI"
      ? "The class log works only on your published web address (it needs the Vercel function and the database), not in the local preview."
      : "Class log problem: " + err.message);
  }
  async function load() {
    try { rows = await call(); draw(); status(rows.length ? rows.length + " saved run(s), newest first." : "No saved runs yet. Save the first one."); }
    catch (err) { explain(err); }
  }
  $c("clSave").addEventListener("click", async () => {
    let r; try { r = SIM.calculate({ ...state }); } catch (err) { status("The page has an error; fix it before saving."); return; }
    status("Saving...");
    try {
      await call({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        sim: simId, nickname: $c("clNick").value, note: $c("clNote").value, settings: { ...state },
        results: (r.cards || []).map(c => ({ label: c.label, value: c.value })) }) });
      $c("clNote").value = ""; await load(); status("Saved. " + $c("clStatus").textContent);
    } catch (err) { explain(err); }
  });
  load();
})();

# Omitted-variable bias

**The question:** How wrong is a "causal" coefficient when one confounder is left out of the model?

## What you see
Cards show the true effect, the estimate without the confounder from the formula, the estimate from one simulated sample (fixed seed) and the estimate with the confounder included. The chart plots the estimate against the confounder's correlation with X, with the formula, a simulated sample per point and the true effect. The aha: the bias is simply the confounder's effect times its correlation with X; with n small the simulated points scatter around the formula line.

## The model
- Z ~ N(0,1); X = rho*Z + sqrt(1-rho^2)*noise; Y = b*X + g*Z + noise (SD 1).
- Estimate without Z (formula) = b + g*rho (X has variance 1).
- Simulated: n people with seed 2024; least squares of Y on X, and of Y on X and Z.
- Formula computed, samples simulated.

## The evidence
- Antonakis, J., Bendahan, S., Jacquart, P., & Lalive, R. (2010). On making causal claims: A review and recommendations. *The Leadership Quarterly*, 21(6), 1086-1120. https://doi.org/10.1016/j.leaqua.2010.10.010  — reviews omitted-variable and other endogeneity threats to causal claims in management research (abstract not retrievable; no number used).

## Number check (try these settings; the page must show this)
| Settings | Card / chart | Must show |
|---|---|---|
| start (b .2, g .3, rho .4, n 300) | formula / sample / with Z | 0.32 / 0.4 / 0.29 |
| rho 0 | formula / sample | 0.2 / 0.28 |
| g .4, rho .5 | formula / sample / with Z | 0.4 / 0.48 / 0.3 |
| b 0, g .5, rho .6, n 500 | formula / sample / with Z | 0.3 / 0.3 / 0.04 |
| start (independent check) | slope of Y on X | 0.3227 from a separate Python script with 400,000 simulated people (close to the formula's 0.32) |

## Extend it (pick one; each is one prompt for the AI)
1. Easy: "Add a card showing the bias (estimate without Z minus true effect)."
2. Medium: "Add a second confounder Z2 with its own effect and correlation and show the combined bias."
3. Harder: "Repeat the simulation 200 times at the chosen settings and show the average and the 95% range of the estimate."

## Limits of this simulation
- One confounder, linear effects, normal variables, no measurement error.
- The "sample" numbers come from one fixed seed, so they show one possible sample, not an average.
- Controlling for Z works here only because Z is measured perfectly.

## My extension
- Added a card "Bias (without Z - true effect)" = formula estimate minus true effect = g x rho.
- Number check: start (b .2, g .3, rho .4, n 300) -> bias 0.12; b 0, g .5, rho .6, n 500 -> bias 0.3.

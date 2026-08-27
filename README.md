# Twenty-Two Years — v4

A decision simulation about how a house gets built, and what that asks of the
person who eventually has to maintain the septic tank.

## Files

- `index.html`   the entire game. Self-contained: React is bundled in, nothing
                 is fetched from the internet. Double-click to open; works online
                 or offline. The full component source is the last `<script>`.
- `content.json` OPTIONAL. All editable text/images. If it sits next to
                 index.html on a web server, visitors see your version instead of
                 the built-in defaults. Shipped pre-filled with the v4 text.
- `TwentyTwoYears_v4.js`  the readable source for that last `<script>`
                 (plain React via a small `h = React.createElement` helper — no
                 build step, so it can be edited and pasted straight back in).

## Publish it (about 30 seconds)

1. Go to https://app.netlify.com/drop
2. Drag this whole folder onto the page.
3. You get a live URL. Share it.

Create the free account when prompted, or the URL expires in a few hours.
Cloudflare Pages, GitHub Pages and Vercel work identically. Google Drive does not.

## Edit content, then publish your version

1. Open your live URL with `?edit=1` on the end.
2. Edit text and upload images (including the three outcome images and the
   op-ed / field-note link).
3. Backup & reset → Export content JSON → rename to exactly `content.json` →
   drop the folder onto Netlify again.

Visitors without `?edit=1` never see the edit button.

---

## What v4 changes (the big rework)

This version stops teaching "the right septic-tank answer" and instead simulates
the messy environment in which sanitation outcomes actually get produced.

- **No "correct answer" signalling during play.** No option is ever labelled
  careful / cheap / proper / correct. Every card shows only its cost, a **Today**
  line (what it gets you now) and a **Later** line (what it sets up), plus an
  optional **"Why does this matter?"** expander for the technical basis.
- **A hidden 4-variable model, not a right/wrong score.** Each choice moves
  **Access, Maintainability, Exposure control** and **Accountability**.
  Combinations decide the ending, so a cheap tank with good access and
  ventilation can be *safe*, while an expensive tank that is hidden and sealed
  can be *unsafe*. There are multiple safe paths, and "winning" means the future
  maintenance job can be done safely — not spending the most.
- **Three honest outcomes: 🟢 Safe / 🟠 Difficult / 🔴 Unsafe to maintain.**
  The verdict is about the *conditions of the work*. Death is never pinned on a
  single homeowner decision; only the worst combination (no access + no vent)
  adds a conditional escalation beat noting these are the conditions in which
  workers are harmed.
- **Decision 1 reframed** to "How will you organise the build?" — three realistic
  arrangements (you + maestri / contractor-managed / architect- or engineer-led),
  with fees shown as your feedback specified: ₹35k/mo × 6 for the maestri,
  and explicit **7–15%** / **5–20%** of construction cost (with the indicative ₹
  committed) for the others. The structural engineer is treated as an
  accountability layer, not a fifth "answer."
- **Regulatory claims softened.** No universal "only a structural engineer's seal
  counts" or "outside the city = no OC" rules baked into the mechanics — those
  vary by jurisdiction and are flagged as pending expert validation. The
  sanitation-engineering layer (IS 2470 / CPHEEO) is where the technical notes sit.
- **A persistent budget reference** (₹20,00,000, with the rest of the house
  pre-committed) — a factor to weigh, never a blocker.
- **The worker appears from the start** as a small silhouette ("one person you
  won't meet while building this house"), paid off at the end.
- **The years pass as one crisp block**, ending with the operator's line:
  "How am I supposed to do this?"
- **The reveal is a payoff, not an audit:** verdict first (with an outcome image),
  then what happened to the worker → why (the four meters) → what you thought vs.
  what you were actually deciding → your decision trail (with how choices
  combined) → the decisions that mattered → what you did right → where the system
  broke (the chain from homeowner to operator) → the final question.

## Images

All image slots are placeholders — upload your own under `?edit=1`: the opening
banner, each decision's stage reference image (banner), a **reference image for
each individual option** (shown on the option card), and the three outcome images
(safe / difficult / unsafe). Images are auto-resized and stored inside
`content.json`, so keep them reasonably small.

## Note on the model

The exact variable points per option live in `TwentyTwoYears_v4.js`
(`computeVars` / `verdict`) and were signed off before the build. Editing text in
`?edit=1` never changes the model; only the code does.

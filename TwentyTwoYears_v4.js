"use strict";
const { useState, useEffect, useRef, useCallback } = React;
const h = React.createElement;

/* ============================== TOKENS ============================== */
const C = {
  paper: "#EFEBE0", paperDeep: "#E3DED0", ink: "#16324F", inkSoft: "#4A6076",
  cement: "#C9C4B6", oxide: "#A8452C", brass: "#B08829", tank: "#0B1216",
  methane: "#8FA85A", safe: "#3E7D5A", amber: "#C08A2E", bone: "#DDD8CC",
  ed: "#F7F6F3", edLine: "#D8D4C9",
};
const display = "'Anton','Arial Narrow',sans-serif";
const body = "'IBM Plex Sans',system-ui,sans-serif";
const mono = "'IBM Plex Mono',ui-monospace,monospace";
const rupee = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const STORE_KEY = "sanman:twentytwo:v4";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Anton&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
.tty-banner{width:100%;aspect-ratio:16/9;background-size:cover;background-position:center;background-repeat:no-repeat;background-color:rgba(0,0,0,.06);margin-bottom:22px;border:1px solid rgba(0,0,0,.12);}
.tty-buildgrid{display:grid;grid-template-columns:minmax(0,1fr) 232px;gap:34px;margin-top:22px;align-items:start;}
.tty-optcard{display:block;width:100%;text-align:left;padding:16px 18px;}
@media (max-width:860px){ .tty-buildgrid{grid-template-columns:1fr;gap:22px;} .tty-side{order:-1;} }
`;

/* ============================== CONTENT ============================== */
const DEFAULT_CONTENT = {
  meta: {
    eyebrow: "SANMAN · a decision simulation",
    title: "TWENTY", title2: "TWO YEARS",
    motif: "There is one person you won’t meet while building this house.",
    intro1: "You are building a single-storey house on a 30 × 40 ft site — about 1,200 sq ft — on the edge of the city, where there is no municipal sewer connection.",
    intro2: "Your construction budget is ₹20 lakh. You will make eight decisions. None of them looks like a decision about a sanitation worker.",
    intro3: "Twenty-two years later, someone will have to empty the septic tank you built.",
    question: "What will the house ask that person to do?",
    footnote: "~6 minutes · Based on field interviews with homeowners, masons, contractors, engineers and architects in Karnataka and Tamil Nadu.",
    cta: "Start building",
    banner: null,
  },
  howto: {
    title: "How to play",
    lines: [
      "There is no obviously correct answer.",
      "Every choice has a cost.",
      "Every choice solves one problem and may create another.",
      "Make the decision you would actually make.",
    ],
    cta: "Begin",
  },
  budget: { total: 2000000, base: 1550000, label: "House budget" },
  stages: [
    {
      title: "How will you organise the build?",
      prompt: "You have to decide who will run the construction day to day. You can still bring in specialists when you need them. The question is: who holds the project together?",
      reallyAbout: "Who notices when nobody has thought through the septic tank?",
      why: null,
      options: [
        { key: "A", label: "You + the maestri", cost: 210000, costNote: "₹35,000/mo × ~6 months", today: "You stay closely involved and avoid consultant fees.", later: "More decisions stay between you and the person building the house.", img: null, eff: { acc: 0 } },
        { key: "B", label: "Contractor-managed", cost: 200000, costNote: "7–15% of construction cost · ≈₹2.0L committed (10% of ₹20L)", today: "One person coordinates most of the work.", later: "You have less day-to-day control over individual construction decisions.", img: null, eff: { acc: 1 } },
        { key: "C", label: "Architect or engineer-led build", cost: 250000, costNote: "5–20% of construction cost · ≈₹2.5L committed (12.5% of ₹20L)", today: "More decisions are documented before construction.", later: "More professional fees, and more time before work starts.", img: null, eff: { acc: 2 } },
      ],
    },
    {
      title: "Where will the septic tank go?",
      prompt: "Your family wants it away from the kitchen and the children’s play area. You also have to weigh where the house sits, where the borewell is, the slope of the land, how wastewater will flow — and how a desludging vehicle or hose will eventually reach the tank.",
      reallyAbout: "Can the person who has to empty the tank actually reach it?",
      why: null,
      options: [
        { key: "A", label: "Behind the house", cost: 0, costNote: null, today: "The tank disappears from view.", later: "Access is awkward, and the tank sits close to the kitchen wall.", img: null, eff: { a: 0 } },
        { key: "B", label: "Along the side of the house", cost: 0, costNote: null, today: "You give up part of the side yard.", later: "Future maintenance has a clearer route to the tank.", img: null, eff: { a: 1 } },
        { key: "C", label: "Along the access edge", cost: 0, costNote: null, today: "You lose some frontage and parking flexibility.", later: "Equipment can reach it, and the site drains away from the house.", img: null, eff: { a: 2 } },
      ],
    },
    {
      title: "What will you build underground?",
      prompt: "The mason gives you three options.",
      reallyAbout: "What happens to the waste before someone has to remove it?",
      why: "Septic-tank sizing depends on users, wastewater flow and cleaning interval; the design should be calculated rather than chosen by shape or price. CPHEEO on-site sanitation guidance references IS 2470 for these calculations.",
      options: [
        { key: "A", label: "Precast rings", cost: 18000, costNote: null, today: "₹18,000, and done quickly.", later: "You are relying heavily on how the rings are joined, sealed and arranged.", img: null, eff: { m: 0, e: 0 } },
        { key: "B", label: "Single-compartment masonry tank", cost: 38000, costNote: null, today: "A familiar method at a middle price.", later: "Limited separation between settling solids and outgoing liquid.", img: null, eff: { m: 1, e: 0 } },
        { key: "C", label: "Two-compartment baffled tank", cost: 66000, costNote: null, today: "The most you will spend underground.", later: "Better separation, and a design that can be maintained more predictably.", img: null, eff: { m: 2, e: 1 } },
      ],
    },
    {
      title: "What will the person doing the maintenance be able to reach?",
      prompt: "The yard is nearly finished. The tiler asks how you want the septic-tank openings finished.",
      reallyAbout: "Are you designing the tank for the person who lives here — or the person who will eventually open it?",
      why: "IS 2470-based guidance specifies access openings for septic-tank compartments and removable covers.",
      options: [
        { key: "A", label: "Hide everything under a flush slab", cost: 4000, costNote: null, today: "The cleanest-looking finish.", later: "Opening the tank later means breaking into the finished surface.", img: null, eff: { a: 0, m: 0, e: 0 } },
        { key: "B", label: "One small inspection opening", cost: 7000, costNote: null, today: "Almost invisible once the yard is finished.", later: "You can inspect and work through the opening, but access is limited.", img: null, eff: { a: 1, m: 1, e: 1 } },
        { key: "C", label: "Accessible openings over each chamber", cost: 15000, costNote: null, today: "The covers remain visible in the yard.", later: "The tank can be reached without breaking the yard apart.", img: null, eff: { a: 2, m: 2, e: 2 } },
      ],
    },
    {
      title: "The tank needs air. Where will it go?",
      prompt: "The tank produces gases as waste breaks down. Your builder says nobody wants a pipe sticking up, and offers to hide it.",
      reallyAbout: "Where do the gases go when someone opens the tank?",
      why: "IS 2470-based guidance specifies ventilation and mesh protection; the required height depends on the tank’s relationship to nearby buildings.",
      options: [
        { key: "A", label: "No vent", cost: 0, costNote: null, today: "Nothing to see.", later: "Gases have no controlled route out of the tank.", img: null, eff: { e: 0 } },
        { key: "B", label: "Short hidden vent", cost: 2500, costNote: null, today: "The elevation stays clean.", later: "The vent may not clear the height needed to keep gases away from people.", img: null, eff: { e: 1 } },
        { key: "C", label: "Properly positioned vent with a mesh cap", cost: 5000, costNote: null, today: "One more visible pipe to accommodate.", later: "The tank has a designed route for ventilation.", img: null, eff: { e: 2 } },
      ],
    },
    {
      title: "Where will the liquid go after the tank?",
      prompt: "The septic tank is not the end of the system. The treated effluent has to go somewhere.",
      reallyAbout: "Where does the waste go after it leaves the tank?",
      why: "CPHEEO guidance identifies soak pits and dispersion systems as subsurface disposal options, depending on soil, groundwater and site conditions.",
      options: [
        { key: "A", label: "Connect it to the storm drain", cost: 6000, costNote: null, today: "Cheap, simple, and what everyone nearby seems to do.", later: "Wastewater leaves the property through a system meant for rainwater.", img: null, eff: { m: 0 } },
        { key: "B", label: "Soak pit", cost: 24000, costNote: null, today: "A conventional onsite solution.", later: "Performance depends on soil, groundwater and site conditions.", img: null, eff: { m: 1 } },
        { key: "C", label: "Dispersion trench", cost: 36000, costNote: null, today: "More land taken and more construction.", later: "The effluent gets a larger area through which to disperse.", img: null, eff: { m: 2 } },
      ],
    },
    {
      title: "Who puts the septic tank on paper?",
      prompt: "The house is nearly complete. The drawing has a rectangle labelled ST. Nobody has written down exactly how it is to be built. You have one last opportunity.",
      reallyAbout: "If something is wrong twenty-two years later, is there a design decision anyone can point back to?",
      why: "Professional roles, registration and approval requirements vary by jurisdiction and building type; this simulation does not assume one universal ‘seal’ rule across Karnataka and Tamil Nadu.",
      options: [
        { key: "A", label: "Leave the drawing as it is", cost: 0, costNote: null, today: "No extra fee or delay.", later: "The tank exists, but the details live mainly in someone’s memory.", img: null, eff: { acc: 0 } },
        { key: "B", label: "Add the septic tank to the design", cost: 15000, costNote: null, today: "More drawings and coordination.", later: "Someone can refer back to what was intended.", img: null, eff: { acc: 1 } },
        { key: "C", label: "Have the technical details independently checked", cost: 30000, costNote: null, today: "More cost, and another person to coordinate.", later: "A clearer technical record, checked by the appropriate registered professional for your jurisdiction.", img: null, eff: { acc: 2 } },
      ],
    },
    {
      title: "One last question before you move in",
      prompt: "The house is finished. The tank is underground. The yard looks good. Nobody is asking about it.",
      reallyAbout: "Who checks the sanitation system before the people who built it disappear?",
      why: null,
      options: [
        { key: "A", label: "Move in", cost: 0, costNote: null, today: "You get the keys.", later: "The septic tank becomes someone else’s problem — until it isn’t.", img: null, eff: { acc: 0 } },
        { key: "B", label: "Do one final sanitation check", cost: 15000, costNote: "₹10,000–₹20,000", today: "You delay the move and spend a little more.", later: "A problem invisible from the living room may still be caught while the house is new.", img: null, eff: { acc: 2 } },
      ],
    },
  ],
  years: {
    items: [
      ["Year 1", "The yard settles."],
      ["Year 3", "The first smell appears after heavy rain."],
      ["Year 7", "The bathrooms are retiled."],
      ["Year 11", "Your daughter’s wedding fills the house."],
      ["Year 16", "The septic tank needs emptying."],
      ["Year 22", "The downstairs toilet backs up."],
    ],
    arrival: "A desludging operator arrives. He looks at the tank. He looks at the access. He looks at the truck.",
    quote: "How am I supposed to do this?",
    cta: "See what you built",
    banner: null,
  },
  reveal: {
    header1: "YOUR HOUSE CREATED A JOB.",
    header2: "The question is whether it created a safe one.",
    states: {
      safe: { tag: "SAFE TO MAINTAIN", body: "The tank can be reached without breaking the structure. The approach is workable. There is ventilation and a defined disposal arrangement. The worker does not need to enter the tank.", headline: "You won.", sub: "Not because you picked the most expensive options — because you made the future maintenance job possible to do safely." },
      difficult: { tag: "DIFFICULT TO MAINTAIN", body: "The worker can complete the job, but the tank is awkward to reach, poorly documented, or hard to open. The system has pushed risk onto the person doing the work.", headline: "You didn’t lose.", sub: "But you left someone else to absorb the cost of your decisions." },
      unsafe: { tag: "UNSAFE TO MAINTAIN", body: "The combination of access, design, ventilation, location and deterioration creates conditions in which safe desludging is difficult or impossible. The worker is pressured to improvise.", headline: "This is where the system breaks.", sub: "Not at the septic tank — at the point where someone’s job becomes more dangerous than the house owner’s problem." },
    },
    worker: {
      safe: "The operator brings the truck to the access point, lifts the covers, and runs the suction line into the chambers from outside. Thirty-five minutes, and he is gone. He never has to put any part of himself into the tank.",
      difficult: "The operator gets it done, but not easily — reaching the tank, working through a narrow opening, clearing what the design let settle. He improvises. It takes longer than it should, and some of the risk the house avoided has quietly become his.",
      unsafe: "There is no way to empty this tank from outside it. To finish the job, the operator has to open the finished surface, work through whatever gap he can make, and get down close to — or into — the tank.",
      escalate: "With no ventilation, the air inside a tank closed for years is not just foul — it is dangerous. These are the exact conditions in which desludging workers are overcome, and in which, every year across the country, some do not come back out. Nothing here names a single cause. That is the point: the danger was built in long ago, by ordinary decisions, and nobody was ever responsible for catching it.",
    },
    imgSafe: null, imgDifficult: null, imgUnsafe: null,
    whyTitle: "WHY",
    whyNote: "Four things decided the job. No single choice set them — combinations did.",
    thoughtTitle: "WHAT YOU THOUGHT YOU WERE DECIDING",
    thoughtRows: [
      ["Who builds my house?", "Who holds the decisions together?"],
      ["Where should I hide the septic tank?", "Can it be reached for maintenance?"],
      ["Which tank is cheapest?", "How will solids and liquid behave over time?"],
      ["How should I finish the yard?", "Can the tank be opened without breaking things?"],
      ["Should I hide the vent?", "Where will the gases go?"],
      ["Where should the outlet go?", "Where will the effluent end up?"],
      ["Do I need more drawings?", "Is anyone accountable for the sanitation design?"],
      ["Can I move in?", "Has anyone checked the system before responsibility disappears?"],
    ],
    trailTitle: "YOUR DECISION TRAIL",
    matteredTitle: "THE DECISIONS THAT MATTERED MOST",
    matteredDims: [
      ["Access", "What the worker could physically reach."],
      ["Maintainability", "Whether the system could be emptied without dangerous improvisation."],
      ["Accountability", "Whether anyone was responsible for designing and checking the system."],
    ],
    didRightTitle: "WHAT YOU DID RIGHT",
    didRight: [
      ["You designed for the future.", "You considered the person who would maintain the system, not only the people who would live in the house."],
      ["You accepted a visible trade-off.", "You gave up some money, space or aesthetic neatness to make maintenance possible."],
      ["You created accountability.", "Someone had to think about the sanitation system before it disappeared underground."],
    ],
    brokeTitle: "WHERE THE SYSTEM BROKE",
    brokeIntro: "The homeowner was not the only actor. Each one made a reasonable decision within what they could see.",
    chain: [
      ["HOMEOWNER", "decides what matters"],
      ["DESIGNER / ENGINEER", "translates decisions into drawings"],
      ["BUILDER / MAESTRI", "turns drawings into a physical tank"],
      ["APPROVAL / INSPECTION", "may or may not see the sanitation details"],
      ["FUTURE HOUSEHOLD", "forgets what was built"],
      ["DESLUDGING OPERATOR", "inherits the physical reality"],
    ],
    finalTitle: "Who was this house designed for?",
    finalBody: "The family who lived in it? Or the worker who would eventually have to maintain it?",
    motifPayoff: "The worker was never in the room when these decisions were made. But the consequences were. This was the person your decisions were designing for.",
    oped: { label: "Read the field note", url: "", note: "A longer piece on the people upstream of the tank — where these choices are really made, and how they might be caught." },
    credits: "SANMAN · eGov Foundation. Composite scenario from field interviews in Karnataka and Tamil Nadu. Sanitation-engineering references: CPHEEO on-site sanitation guidance and IS 2470. Professional-role and approval requirements vary by jurisdiction and are pending expert validation.",
  },
};

/* ============================== ENGINE ============================== */
const MAX = { a: 4, m: 6, e: 5, acc: 6 };
const VRANK = { safe: 2, difficult: 1, unsafe: 0 };
function computeVars(content, choices) {
  const v = { a: 0, m: 0, e: 0, acc: 0 };
  choices.forEach((ci, i) => {
    if (ci == null) return;
    const o = content.stages[i] && content.stages[i].options[ci];
    if (o && o.eff) for (const k in o.eff) v[k] += o.eff[k];
  });
  return v;
}
function verdict(v) {
  const a = v.a, e = v.e;
  let kind;
  if (a >= 3 && e >= 3) kind = "safe";
  else if (a <= 1 || e === 0 || (a <= 2 && e <= 1)) kind = "unsafe";
  else kind = "difficult";
  return { kind, escalate: a <= 1 && e === 0 };
}
function levelWord(val, max) { const r = val / max; return r >= 0.66 ? "Strong" : r >= 0.34 ? "Adequate" : "Low"; }
function committed(content, choices) {
  let c = content.budget.base;
  choices.forEach((ci, i) => { if (ci != null) c += content.stages[i].options[ci].cost || 0; });
  return c;
}
const minCostIn = (stage) => Math.min.apply(null, stage.options.map((o) => o.cost || 0));
function bestAltImprovement(content, choices, i) {
  const cur = VRANK[verdict(computeVars(content, choices)).kind];
  let best = cur, found = null;
  content.stages[i].options.forEach((o, oi) => {
    if (oi === choices[i]) return;
    const t = [...choices]; t[i] = oi;
    const r = VRANK[verdict(computeVars(content, t)).kind];
    if (r > best) { best = r; found = o; }
  });
  return found;
}
const DIM_STAGES = { Access: [1, 3], Maintainability: [2, 3, 5], Accountability: [0, 6, 7] };
function contribTag(stage, opt) {
  const dims = ["a", "e", "m", "acc"];
  const names = { a: "reach", e: "air / ventilation", m: "separation", acc: "accountability" };
  const held = [], gave = [];
  dims.forEach((d) => {
    const maxeff = Math.max.apply(null, stage.options.map((o) => (o.eff && o.eff[d]) || 0));
    if (maxeff <= 0) return;
    const val = (opt.eff && opt.eff[d]) || 0;
    (val >= maxeff ? held : gave).push(names[d]);
  });
  return { held, gave };
}
function interactions(content, choices) {
  const out = [];
  const g = (i) => content.stages[i] && content.stages[i].options[choices[i]];
  const ef = (o, d) => (o && o.eff && o.eff[d]) || 0;
  const loc = g(1), lid = g(3), vent = g(4);
  if (loc && lid && ef(loc, "a") <= 0 && ef(lid, "a") <= 0)
    out.push("You put the tank out of sight and finished over it. On its own, either might have been workable — together they left almost no way in.");
  if (lid && vent && ef(lid, "a") <= 1 && ef(vent, "e") <= 0)
    out.push("A tank that is hard to open, with no vent, is the combination that puts a person into bad air.");
  return out;
}

/* ============================== IMAGE / STORAGE UTILS ============================== */
function processImage(file, maxW, quality) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxW / img.width);
          const w = Math.max(1, Math.round(img.width * scale)), hh = Math.max(1, Math.round(img.height * scale));
          const cv = document.createElement("canvas"); cv.width = w; cv.height = hh;
          const ctx = cv.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, hh); ctx.drawImage(img, 0, 0, w, hh);
          resolve(cv.toDataURL("image/jpeg", quality));
        } catch (err) { reject(err); }
      };
      img.onerror = () => reject(new Error("Could not read that image"));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Could not read that file"));
    reader.readAsDataURL(file);
  });
}
const approxBytes = (o) => { try { return new Blob([JSON.stringify(o)]).size; } catch (e) { return JSON.stringify(o).length; } };
const fmtBytes = (b) => (b > 1048576 ? (b / 1048576).toFixed(2) + " MB" : Math.round(b / 1024) + " KB");

/* ============================== SMALL UI ============================== */
function Btn({ children, onClick, tone = "ink", wide, small, disabled }) {
  const bg = tone === "ink" ? C.ink : tone === "oxide" ? C.oxide : tone === "safe" ? C.safe : "transparent";
  const fg = tone === "ghost" ? C.ink : C.paper;
  return h("button", { onClick, disabled, style: {
    fontFamily: mono, fontSize: small ? 10 : 11, letterSpacing: ".12em", textTransform: "uppercase",
    padding: small ? "8px 13px" : "13px 22px", background: disabled ? "#B9B4A6" : bg, color: fg,
    border: tone === "ghost" ? `1px solid ${C.ink}` : "none", cursor: disabled ? "not-allowed" : "pointer",
    width: wide ? "100%" : "auto", fontWeight: 600,
  } }, children);
}
function Silhouette({ size = 52, color = "#7C8C94" }) {
  return h("svg", { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true },
    h("circle", { cx: 12, cy: 7, r: 3.3, fill: color }),
    h("path", { d: "M4.5 21c0-4.4 3.4-7.4 7.5-7.4s7.5 3 7.5 7.4", stroke: color, strokeWidth: 2, fill: "none", strokeLinecap: "round" }));
}
function Meter({ label, val, max, tone }) {
  const pct = Math.max(4, Math.round((val / max) * 100));
  return h("div", { style: { marginBottom: 12 } },
    h("div", { style: { display: "flex", justifyContent: "space-between", fontFamily: mono, fontSize: 10, letterSpacing: ".06em", textTransform: "uppercase", color: "#A9B6BC", marginBottom: 5 } },
      h("span", null, label), h("span", { style: { color: tone } }, levelWord(val, max))),
    h("div", { style: { height: 8, background: "rgba(221,216,204,0.12)" } },
      h("div", { style: { height: "100%", width: pct + "%", background: tone } })));
}
function Field({ label, value, onChange, rows, hint, mono: isMono }) {
  const shared = { width: "100%", fontFamily: isMono ? mono : body, fontSize: 13.5, lineHeight: 1.5, padding: "9px 11px", border: `1px solid ${C.edLine}`, background: "#fff", color: C.ink, borderRadius: 2, resize: "vertical", boxSizing: "border-box" };
  return h("label", { style: { display: "block", marginBottom: 14 } },
    h("div", { style: { fontFamily: mono, fontSize: 9.5, letterSpacing: ".12em", textTransform: "uppercase", color: C.inkSoft, marginBottom: 5 } }, label),
    rows ? h("textarea", { rows, value: value == null ? "" : value, onChange: (e) => onChange(e.target.value), style: shared })
         : h("input", { value: value == null ? "" : value, onChange: (e) => onChange(e.target.value), style: shared }),
    hint && h("div", { style: { fontSize: 11.5, color: C.inkSoft, marginTop: 4, fontStyle: "italic" } }, hint));
}
function ImageField({ label, value, onChange, maxW = 1200, quality = 0.7, hint }) {
  const ref = useRef(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  async function onFile(e) {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    setBusy(true); setErr("");
    try { onChange(await processImage(f, maxW, quality)); } catch (ex) { setErr(ex.message || "Could not process image"); }
    setBusy(false); if (ref.current) ref.current.value = "";
  }
  return h("div", { style: { marginBottom: 16 } },
    h("div", { style: { fontFamily: mono, fontSize: 9.5, letterSpacing: ".12em", textTransform: "uppercase", color: C.inkSoft, marginBottom: 5 } }, label),
    h("div", { style: { display: "flex", gap: 12, alignItems: "flex-start" } },
      h("div", { style: { width: 118, height: 74, flex: "none", border: `1px dashed ${C.edLine}`, background: value ? `#fff url(${value}) center/cover no-repeat` : "#FAF9F6", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 9, color: "#A9A498" } }, !value && (busy ? "processing…" : "no image")),
      h("div", { style: { flex: 1 } },
        h("div", { style: { display: "flex", gap: 7, flexWrap: "wrap" } },
          h(Btn, { small: true, onClick: () => ref.current && ref.current.click() }, value ? "Replace" : "Upload"),
          value && h(Btn, { small: true, tone: "oxide", onClick: () => onChange(null) }, "Remove")),
        h("input", { ref, type: "file", accept: "image/*", onChange: onFile, style: { display: "none" } }),
        h("div", { style: { fontSize: 11.5, color: C.inkSoft, marginTop: 6, fontStyle: "italic", lineHeight: 1.4 } }, err ? h("span", { style: { color: C.oxide } }, err) : (hint || `Auto-resized to ${maxW}px wide.`)))));
}
function Banner({ src }) { return src ? h("div", { className: "tty-banner", style: { backgroundImage: `url(${src})` } }) : null; }

/* ============================== APP SHELL ============================== */
function TwentyTwoYearsV2() {
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [mode, setMode] = useState("play");
  const canEdit = typeof EDIT_ENABLED !== "undefined" && EDIT_ENABLED;
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState("");
  useEffect(() => {
    let alive = true;
    (async () => {
      let published = null;
      try { if (location.protocol.indexOf("http") === 0) { const r = await fetch("content.json", { cache: "no-store" }); if (r.ok) published = await r.json(); } } catch (e) {}
      if (alive && published) { setContent({ ...DEFAULT_CONTENT, ...published }); setLoaded(true); return; }
      try { const res = await window.storage.get(STORE_KEY); if (alive && res && res.value) { setContent({ ...DEFAULT_CONTENT, ...JSON.parse(res.value) }); setStatus("Loaded your saved version"); } } catch (e) {}
      if (alive) setLoaded(true);
    })();
    return () => { alive = false; };
  }, []);
  const save = useCallback(async (next) => {
    setStatus("Saving…");
    try { await window.storage.set(STORE_KEY, JSON.stringify(next)); setStatus("Saved · " + fmtBytes(approxBytes(next))); }
    catch (e) { setStatus("Could not save — content may be too large."); }
  }, []);
  if (!loaded) return h("div", { style: { fontFamily: body, background: C.paper, padding: 40, color: C.inkSoft } }, h("style", null, FONTS), "Loading…");
  return h("div", { style: { fontFamily: body, minHeight: "100%" } },
    h("style", null, FONTS),
    canEdit && h(TopBar, { mode, setMode, status }),
    canEdit && mode === "edit" ? h(Editor, { content, setContent, save, setStatus }) : h(Game, { content }));
}
function TopBar({ mode, setMode, status }) {
  return h("div", { style: { background: C.ink, color: C.paper, padding: "9px 16px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" } },
    h("div", { style: { fontFamily: mono, fontSize: 10, letterSpacing: ".18em", textTransform: "uppercase", opacity: .85 } }, "SANMAN · Twenty-Two Years"),
    h("div", { style: { display: "flex", marginLeft: "auto" } }, ["play", "edit"].map((m) =>
      h("button", { key: m, onClick: () => setMode(m), style: { fontFamily: mono, fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", padding: "7px 16px", cursor: "pointer", fontWeight: 600, background: mode === m ? C.brass : "transparent", color: mode === m ? C.ink : C.paper, border: `1px solid ${mode === m ? C.brass : "rgba(239,235,224,.35)"}` } }, m === "play" ? "Play" : "Edit content"))),
    status && h("div", { style: { fontFamily: mono, fontSize: 10, opacity: .8, width: "100%", paddingTop: 2 } }, status));
}

/* ============================== GAME ============================== */
function Game({ content }) {
  const [phase, setPhase] = useState("intro");
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState(Array(content.stages.length).fill(null));
  const [whyOpen, setWhyOpen] = useState(false);
  const v = computeVars(content, choices);
  const out = verdict(v);
  const comm = committed(content, choices);
  const remaining = content.budget.total - comm;

  function choose(oi) {
    const next = [...choices]; next[step] = oi; setChoices(next); setWhyOpen(false);
    if (step === content.stages.length - 1) setPhase("years"); else setStep(step + 1);
  }
  function back() { if (step > 0) { setStep(step - 1); setWhyOpen(false); } }
  function jump(i) { if (i <= step || choices[i] != null) { setStep(i); setWhyOpen(false); } }
  function restart() { setPhase("intro"); setStep(0); setChoices(Array(content.stages.length).fill(null)); setWhyOpen(false); }

  const dark = phase === "years" || phase === "reveal";
  const wrap = { background: dark ? C.tank : C.paper, color: dark ? C.bone : C.ink, minHeight: "100%", transition: "background 700ms ease,color 700ms ease" };
  const inner = { maxWidth: 1080, margin: "0 auto", padding: "28px 20px 64px" };

  if (phase === "intro")
    return h("div", { style: wrap }, h("div", { style: inner },
      h("div", { style: { display: "flex", alignItems: "center", gap: 14, marginBottom: 20 } },
        h(Silhouette, { size: 46 }),
        h("div", { style: { fontFamily: mono, fontSize: 12, letterSpacing: ".04em", color: C.inkSoft, maxWidth: 360, lineHeight: 1.5 } }, content.meta.motif)),
      h(Banner, { src: content.meta.banner }),
      h("div", { style: { fontFamily: mono, fontSize: 10.5, letterSpacing: ".2em", textTransform: "uppercase", color: C.oxide } }, content.meta.eyebrow),
      h("h1", { style: { fontFamily: display, fontSize: "clamp(48px,10vw,116px)", lineHeight: .86, margin: "14px 0 0" } }, content.meta.title, h("br", null), content.meta.title2),
      h("div", { style: { height: 3, width: 130, background: C.oxide, margin: "24px 0" } }),
      h("p", { style: { fontSize: 17, lineHeight: 1.6, maxWidth: 640, margin: 0 } }, content.meta.intro1),
      h("p", { style: { fontSize: 15.5, lineHeight: 1.65, maxWidth: 640, marginTop: 14, color: C.inkSoft } }, content.meta.intro2),
      h("p", { style: { fontSize: 15.5, lineHeight: 1.65, maxWidth: 640, marginTop: 14 } }, content.meta.intro3),
      h("p", { style: { fontFamily: display, fontSize: "clamp(22px,3.4vw,32px)", lineHeight: 1.1, maxWidth: 640, margin: "22px 0 0", color: C.ink } }, content.meta.question),
      h("div", { style: { marginTop: 30 } }, h(Btn, { onClick: () => setPhase("howto") }, content.meta.cta)),
      h("p", { style: { fontFamily: mono, fontSize: 10.5, color: C.inkSoft, marginTop: 26, lineHeight: 1.7, maxWidth: 560 } }, content.meta.footnote)));

  if (phase === "howto")
    return h("div", { style: wrap }, h("div", { style: { ...inner, paddingTop: 60 } },
      h("h2", { style: { fontFamily: display, fontSize: "clamp(34px,6vw,60px)", margin: "0 0 26px" } }, content.howto.title),
      h("div", { style: { display: "flex", flexDirection: "column", gap: 14, maxWidth: 560 } }, content.howto.lines.map((l, i) =>
        h("div", { key: i, style: { display: "flex", gap: 14, alignItems: "baseline" } },
          h("span", { style: { fontFamily: mono, fontSize: 12, color: C.oxide } }, String(i + 1).padStart(2, "0")),
          h("span", { style: { fontSize: 17, lineHeight: 1.5 } }, l)))),
      h("div", { style: { marginTop: 34 } }, h(Btn, { onClick: () => setPhase("build") }, content.howto.cta))));

  if (phase === "build") {
    const stage = content.stages[step];
    const cheapest = minCostIn(stage);
    return h("div", { style: wrap }, h("div", { style: inner },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `2px solid ${C.ink}`, paddingBottom: 10, gap: 12, flexWrap: "wrap" } },
        h("div", { style: { display: "flex", gap: 10, alignItems: "center" } },
          h("button", { onClick: back, disabled: step === 0, style: { fontFamily: mono, fontSize: 10, letterSpacing: ".12em", textTransform: "uppercase", background: "transparent", border: `1px solid ${step === 0 ? C.cement : C.ink}`, color: step === 0 ? C.cement : C.ink, padding: "6px 11px", cursor: step === 0 ? "not-allowed" : "pointer", fontWeight: 600 } }, "← Back"),
          h("div", { style: { display: "flex", gap: 4 } }, content.stages.map((_, i) => {
            const answered = choices[i] != null; const clickable = i <= step || answered;
            return h("button", { key: i, onClick: () => jump(i), title: `Decision ${i + 1}`, style: { width: 26, height: 14, padding: 0, border: "none", background: "transparent", cursor: clickable ? "pointer" : "default", display: "flex", alignItems: "center" } },
              h("div", { style: { width: 26, height: 5, background: i === step ? C.oxide : answered ? C.ink : C.cement } }));
          }))),
        h("div", { style: { fontFamily: mono, fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: C.inkSoft } }, "Decision " + (step + 1) + " of " + content.stages.length)),
      h("div", { className: "tty-buildgrid" },
        h("div", null,
          h(Banner, { src: stage.banner }),
          h("h2", { style: { fontFamily: display, fontSize: "clamp(28px,5vw,46px)", lineHeight: 1.0, margin: "6px 0 14px" } }, stage.title),
          h("p", { style: { fontSize: 15.5, lineHeight: 1.6, maxWidth: 620, margin: "0 0 14px" } }, stage.prompt),
          stage.why && h("div", { style: { margin: "0 0 18px" } },
            h("button", { onClick: () => setWhyOpen(!whyOpen), style: { fontFamily: mono, fontSize: 10.5, letterSpacing: ".08em", textTransform: "uppercase", background: "transparent", border: "none", color: C.oxide, cursor: "pointer", padding: 0 } }, (whyOpen ? "− " : "+ ") + "Why does this matter?"),
            whyOpen && h("p", { style: { fontSize: 13.5, lineHeight: 1.55, color: C.inkSoft, margin: "8px 0 0", maxWidth: 600, borderLeft: `2px solid ${C.cement}`, paddingLeft: 12 } }, stage.why)),
          h("div", { style: { display: "flex", flexDirection: "column", gap: 10 } }, stage.options.map((o, oi) => {
            const chosen = choices[step] === oi; const delta = (o.cost || 0) - cheapest;
            return h("button", { key: oi, className: "tty-optcard", onClick: () => choose(oi), style: { background: C.paperDeep, border: `1px solid ${chosen ? C.oxide : C.ink}`, outline: chosen ? `2px solid ${C.oxide}` : "none", outlineOffset: -3, cursor: "pointer", fontFamily: body, color: C.ink } },
              o.img && h("div", { style: { width: "100%", aspectRatio: "16 / 9", backgroundImage: `url(${o.img})`, backgroundSize: "cover", backgroundPosition: "center", marginBottom: 12, border: `1px solid ${C.cement}` } }),
              h("div", { style: { display: "flex", justifyContent: "space-between", gap: 16, alignItems: "baseline" } },
                h("span", { style: { fontSize: 18, fontWeight: 600, lineHeight: 1.24 } }, o.label),
                h("span", { style: { fontFamily: mono, fontSize: 14.5, fontWeight: 600, whiteSpace: "nowrap" } }, o.cost === 0 ? "₹0" : rupee(o.cost))),
              (o.costNote || delta > 0) && h("div", { style: { fontFamily: mono, fontSize: 10.5, color: C.inkSoft, marginTop: 4 } }, o.costNote ? o.costNote : ("+" + rupee(delta) + " more than the cheapest option here")),
              h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 11 } },
                h("div", null, h("div", { style: { fontFamily: mono, fontSize: 9, letterSpacing: ".08em", color: C.brass } }, "TODAY"), h("div", { style: { fontSize: 13.5, lineHeight: 1.45, marginTop: 3 } }, o.today)),
                h("div", null, h("div", { style: { fontFamily: mono, fontSize: 9, letterSpacing: ".08em", color: C.inkSoft } }, "LATER"), h("div", { style: { fontSize: 13.5, lineHeight: 1.45, marginTop: 3, color: C.inkSoft } }, o.later))));
          })),
          h("p", { style: { fontSize: 13.5, fontStyle: "italic", color: C.inkSoft, margin: "18px 0 0", maxWidth: 600 } }, "What this decision is really about: ", h("strong", { style: { color: C.ink, fontStyle: "normal" } }, stage.reallyAbout))),
        h("div", { className: "tty-side", style: { display: "flex", flexDirection: "column", gap: 16 } },
          h("div", { style: { border: `1px solid ${C.ink}`, padding: 14, background: C.paperDeep } },
            h("div", { style: { fontFamily: mono, fontSize: 9, letterSpacing: ".14em", textTransform: "uppercase", color: C.inkSoft } }, content.budget.label),
            h("div", { style: { fontFamily: display, fontSize: 26, marginTop: 4 } }, rupee(content.budget.total)),
            h("div", { style: { marginTop: 10, fontFamily: mono, fontSize: 11, color: C.inkSoft, lineHeight: 1.8 } },
              h("div", { style: { display: "flex", justifyContent: "space-between" } }, h("span", null, "Committed"), h("span", null, rupee(comm))),
              h("div", { style: { display: "flex", justifyContent: "space-between", color: remaining < 0 ? C.oxide : C.safe } }, h("span", null, "Remaining"), h("span", null, rupee(remaining)))),
            h("div", { style: { marginTop: 8, fontFamily: mono, fontSize: 9, color: C.inkSoft, fontStyle: "italic", lineHeight: 1.5 } }, "A reference, not a limit. One factor among cost, space and upkeep.")),
          h("div", { style: { display: "flex", gap: 10, alignItems: "center", borderLeft: `3px solid ${C.cement}`, paddingLeft: 12 } },
            h(Silhouette, { size: 30 }),
            h("div", { style: { fontFamily: mono, fontSize: 9.5, color: C.inkSoft, lineHeight: 1.5 } }, "Someone will open this in twenty-two years."))))));
  }

  if (phase === "years")
    return h("div", { style: wrap }, h("div", { style: { ...inner, paddingTop: 30 } },
      h(Banner, { src: content.years.banner }),
      h("div", { style: { fontFamily: mono, fontSize: 10.5, letterSpacing: ".2em", textTransform: "uppercase", color: C.methane } }, "The house is finished · " + rupee(comm)),
      h("div", { style: { marginTop: 24, display: "grid", gridTemplateColumns: "84px 1fr", gap: "14px 18px", maxWidth: 640 } },
        content.years.items.reduce((acc, [y, t], i) => { acc.push(h("div", { key: "y" + i, style: { fontFamily: mono, fontSize: 11, color: C.methane, paddingTop: 3 } }, y)); acc.push(h("div", { key: "t" + i, style: { fontSize: 15.5, lineHeight: 1.5 } }, t)); return acc; }, [])),
      h("p", { style: { fontSize: 16, lineHeight: 1.6, maxWidth: 600, marginTop: 30 } }, content.years.arrival),
      h("p", { style: { fontFamily: display, fontSize: "clamp(24px,4vw,38px)", lineHeight: 1.1, color: C.oxide, margin: "12px 0 0", maxWidth: 600 } }, "“" + content.years.quote + "”"),
      h("div", { style: { marginTop: 28 } }, h(Btn, { tone: "oxide", onClick: () => setPhase("reveal") }, content.years.cta))));

  return h("div", { style: wrap }, h("div", { style: inner }, h(Reveal, { content, choices, vars: v, out, comm, onRestart: restart })));
}

/* ============================== REVEAL ============================== */
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function toneForLevel(val, max) { const w = levelWord(val, max); return w === "Strong" ? C.safe : w === "Adequate" ? C.amber : C.oxide; }
const DIM_KEY = { Access: "a", Maintainability: "m", Accountability: "acc" };

function Reveal({ content, choices, vars, out, comm, onRestart }) {
  const R = content.reveal;
  const kind = out.kind;
  const st = R.states[kind];
  const tone = kind === "safe" ? C.safe : kind === "difficult" ? C.amber : C.oxide;
  const img = R["img" + cap(kind)] || null;
  const oped = R.oped || {};
  const inter = interactions(content, choices);
  const pivotal = content.stages.map((_, i) => bestAltImprovement(content, choices, i) ? i : -1).filter((i) => i >= 0);
  const heading = (t) => h("h3", { style: { fontFamily: display, fontSize: 26, letterSpacing: ".01em", margin: "0 0 14px" } }, t);
  const eyebrow = (t, col) => h("div", { style: { fontFamily: mono, fontSize: 10, letterSpacing: ".16em", textTransform: "uppercase", color: col || C.brass } }, t);

  const workerBeats = [R.worker[kind]];
  if (out.escalate) workerBeats.push(R.worker.escalate);

  return h("div", { style: { paddingTop: 8 } },
    // header + image
    h("div", { style: { display: "grid", gridTemplateColumns: img ? "minmax(0,1fr) 300px" : "1fr", gap: 24, alignItems: "center" } },
      h("div", null,
        h("h2", { style: { fontFamily: display, fontSize: "clamp(32px,6vw,58px)", lineHeight: .95, margin: "0 0 8px" } }, R.header1),
        h("p", { style: { fontSize: 16.5, color: "#A9B6BC", margin: 0, maxWidth: 460 } }, R.header2)),
      img && h("div", { style: { minHeight: 170, backgroundImage: `url(${img})`, backgroundSize: "cover", backgroundPosition: "center", border: `1px solid ${tone}` } })),
    // verdict card
    h("div", { style: { marginTop: 24, border: `1px solid ${tone}`, padding: "24px 24px" } },
      h("div", { style: { display: "flex", alignItems: "center", gap: 12 } },
        h("div", { style: { width: 14, height: 14, borderRadius: "50%", background: tone } }),
        h("div", { style: { fontFamily: display, fontSize: "clamp(26px,5vw,44px)", lineHeight: 1, color: tone } }, st.tag)),
      h("p", { style: { fontSize: 16, lineHeight: 1.6, margin: "16px 0 0", maxWidth: 640 } }, st.body),
      h("div", { style: { fontFamily: display, fontSize: 28, margin: "18px 0 4px", color: tone } }, st.headline),
      h("p", { style: { fontSize: 15.5, lineHeight: 1.55, margin: 0, maxWidth: 620, color: C.bone } }, st.sub)),
    // what happened
    h("div", { style: { marginTop: 26 } },
      eyebrow("What happened to the worker", tone),
      workerBeats.map((b, i) => h("p", { key: i, style: { fontSize: i === 0 ? 16.5 : 15, lineHeight: 1.62, maxWidth: 660, margin: "12px 0 0", color: i === 0 ? C.bone : "#B7C0C4" } }, b))),
    // why - meters
    h("div", { style: { marginTop: 30 } },
      eyebrow(R.whyTitle, C.methane),
      h("p", { style: { fontSize: 14, color: "#A9B6BC", margin: "8px 0 16px", maxWidth: 620 } }, R.whyNote),
      h("div", { style: { maxWidth: 520 } },
        h(Meter, { label: "Access — could it be reached?", val: vars.a, max: MAX.a, tone: toneForLevel(vars.a, MAX.a) }),
        h(Meter, { label: "Maintainability — emptied without improvising?", val: vars.m, max: MAX.m, tone: toneForLevel(vars.m, MAX.m) }),
        h(Meter, { label: "Exposure control — where do the gases go?", val: vars.e, max: MAX.e, tone: toneForLevel(vars.e, MAX.e) }),
        h(Meter, { label: "Accountability — was anyone responsible?", val: vars.acc, max: MAX.acc, tone: toneForLevel(vars.acc, MAX.acc) }))),
    // thought vs actual
    h("div", { style: { marginTop: 32 } },
      heading(R.thoughtTitle),
      h("div", { style: { display: "flex", flexDirection: "column", gap: 1 } }, content.stages.map((stg, i) => {
        const row = R.thoughtRows[i] || ["", ""];
        return h("div", { key: i, style: { display: "grid", gridTemplateColumns: "24px minmax(0,1fr) minmax(0,1.1fr)", gap: 14, padding: "11px 12px", background: "rgba(221,216,204,0.04)" } },
          h("div", { style: { fontFamily: mono, fontSize: 11, color: "#7C8C94" } }, String(i + 1).padStart(2, "0")),
          h("div", { style: { fontSize: 13.5, color: "#8FA0A8", fontStyle: "italic" } }, row[0]),
          h("div", { style: { fontSize: 13.5, color: C.bone, fontWeight: 600 } }, row[1]));
      }))),
    // decision trail
    h("div", { style: { marginTop: 32 } },
      heading(R.trailTitle),
      h("div", { style: { display: "flex", flexDirection: "column", gap: 10 } }, content.stages.map((stg, i) => {
        const opt = stg.options[choices[i]]; if (!opt) return null;
        const tags = contribTag(stg, opt); const isPiv = pivotal.indexOf(i) >= 0;
        return h("div", { key: i, style: { border: `1px solid ${isPiv ? "rgba(168,69,44,0.55)" : "rgba(221,216,204,0.18)"}`, borderLeft: `3px solid ${isPiv ? C.oxide : "rgba(221,216,204,0.18)"}`, padding: "13px 15px" } },
          h("div", { style: { fontFamily: mono, fontSize: 9.5, letterSpacing: ".08em", color: "#7C8C94", marginBottom: 6 } }, "DECISION " + (i + 1) + " · " + stg.title),
          h("div", { style: { fontSize: 15, color: C.bone, marginBottom: 8 } }, opt.label),
          h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 } },
            h("div", null, h("span", { style: { fontFamily: mono, fontSize: 9, color: C.brass } }, "THEN  "), h("span", { style: { fontSize: 13, color: "#B7C0C4" } }, opt.today)),
            h("div", null, h("span", { style: { fontFamily: mono, fontSize: 9, color: "#7C8C94" } }, "LATER  "), h("span", { style: { fontSize: 13, color: "#B7C0C4" } }, opt.later))),
          (tags.gave.length || tags.held.length) ? h("div", { style: { marginTop: 9, fontFamily: mono, fontSize: 10, letterSpacing: ".04em" } },
            tags.gave.length ? h("span", { style: { color: C.oxide } }, "gave up: " + tags.gave.join(", ") + "   ") : null,
            tags.held.length ? h("span", { style: { color: C.safe } }, "held: " + tags.held.join(", ")) : null) : null);
      })),
      inter.length > 0 && h("div", { style: { marginTop: 14, background: "rgba(168,69,44,0.08)", borderLeft: `3px solid ${C.oxide}`, padding: "14px 16px" } },
        eyebrow("How the choices combined", C.oxide),
        inter.map((t, i) => h("p", { key: i, style: { fontSize: 14.5, lineHeight: 1.55, margin: "8px 0 0", maxWidth: 640 } }, t)))),
    // decisions that mattered
    h("div", { style: { marginTop: 32 } },
      heading(R.matteredTitle),
      h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 12 } }, R.matteredDims.map(([name, desc], di) => {
        const key = DIM_KEY[name]; const val = vars[key], max = MAX[key]; const dtone = toneForLevel(val, max);
        return h("div", { key: di, style: { border: `1px solid rgba(221,216,204,0.22)`, padding: "15px 16px" } },
          h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline" } },
            h("div", { style: { fontFamily: mono, fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: dtone } }, name),
            h("div", { style: { fontFamily: mono, fontSize: 10, color: dtone } }, levelWord(val, max))),
          h("div", { style: { fontSize: 13, lineHeight: 1.5, marginTop: 7, color: "#A9B6BC" } }, desc),
          h("div", { style: { marginTop: 10, display: "flex", flexDirection: "column", gap: 5 } }, DIM_STAGES[name].map((si) => {
            const o = content.stages[si].options[choices[si]]; if (!o) return null; const piv = pivotal.indexOf(si) >= 0;
            return h("div", { key: si, style: { fontSize: 12, color: piv ? "#F0C4B8" : "#9BA8AE" } }, "· " + o.label + (piv ? "  ◀ mattered" : ""));
          })));
      }))),
    // what you did right
    kind === "safe" && h("div", { style: { marginTop: 32, background: "rgba(62,125,90,0.10)", borderLeft: `3px solid ${C.safe}`, padding: "22px 24px" } },
      eyebrow(R.didRightTitle, C.safe),
      h("div", { style: { marginTop: 12, display: "flex", flexDirection: "column", gap: 12 } }, R.didRight.map((d, i) =>
        h("div", { key: i }, h("div", { style: { fontSize: 15.5, fontWeight: 600, color: C.bone } }, d[0]), h("div", { style: { fontSize: 14, lineHeight: 1.55, color: "#C6D2C2", marginTop: 3 } }, d[1]))))),
    // where system broke
    h("div", { style: { marginTop: 32 } },
      heading(R.brokeTitle),
      h("p", { style: { fontSize: 14.5, color: "#A9B6BC", margin: "0 0 16px", maxWidth: 640, lineHeight: 1.55 } }, R.brokeIntro),
      h("div", { style: { display: "flex", flexDirection: "column", gap: 0 } }, R.chain.map((c, i) =>
        h("div", { key: i },
          h("div", { style: { display: "grid", gridTemplateColumns: "210px 1fr", gap: 16, padding: "10px 14px", background: i === R.chain.length - 1 ? "rgba(168,69,44,0.10)" : "rgba(221,216,204,0.04)", borderLeft: `3px solid ${i === R.chain.length - 1 ? C.oxide : C.methane}` } },
            h("div", { style: { fontFamily: mono, fontSize: 11.5, letterSpacing: ".06em", fontWeight: 600, color: C.bone } }, c[0]),
            h("div", { style: { fontSize: 13.5, color: "#A9B6BC" } }, c[1])),
          i < R.chain.length - 1 && h("div", { style: { fontFamily: mono, fontSize: 12, color: "#5E6C74", padding: "3px 0 3px 20px" } }, "↓"))))),
    // final question
    h("div", { style: { marginTop: 36, borderTop: `1px solid rgba(221,216,204,0.2)`, paddingTop: 30, display: "flex", gap: 18, alignItems: "flex-start" } },
      h(Silhouette, { size: 44, color: tone }),
      h("div", null,
        h("h3", { style: { fontFamily: display, fontSize: "clamp(26px,4.4vw,40px)", lineHeight: 1.02, margin: "0 0 12px" } }, R.finalTitle),
        h("p", { style: { fontSize: 16, lineHeight: 1.6, margin: 0, maxWidth: 620, color: C.bone } }, R.finalBody),
        h("p", { style: { fontSize: 15, lineHeight: 1.6, margin: "14px 0 0", maxWidth: 620, color: "#A9B6BC" } }, R.motifPayoff))),
    // oped
    (oped.note || oped.url) && h("div", { style: { marginTop: 30, border: `1px solid ${C.brass}`, padding: "22px 24px" } },
      eyebrow("Go deeper", C.brass),
      oped.note && h("p", { style: { fontSize: 15.5, lineHeight: 1.6, margin: "10px 0 16px", maxWidth: 620, color: C.bone } }, oped.note),
      oped.url
        ? h("a", { href: oped.url, target: "_blank", rel: "noopener noreferrer", style: { display: "inline-block", fontFamily: mono, fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", padding: "13px 22px", background: C.brass, color: C.tank, fontWeight: 700, textDecoration: "none" } }, oped.label || "Read more")
        : h("div", { style: { fontFamily: mono, fontSize: 10.5, color: "#8A6E1F", fontStyle: "italic" } }, "Add the link in edit mode to turn this into a button.")),
    h("div", { style: { marginTop: 32 } }, h(Btn, { tone: "oxide", onClick: onRestart }, "Build it again")),
    h("p", { style: { fontFamily: mono, fontSize: 10, color: "#6E7C84", marginTop: 20, lineHeight: 1.7, maxWidth: 660 } }, R.credits));
}

/* ============================== EDITOR ============================== */
function Panel({ title, note, children }) {
  return h("div", null,
    h("h2", { style: { fontFamily: display, fontSize: 30, color: C.ink, margin: "0 0 4px" } }, title),
    note && h("p", { style: { fontSize: 13.5, color: C.inkSoft, margin: "0 0 20px", lineHeight: 1.5, fontStyle: "italic" } }, note),
    children);
}
function Editor({ content, setContent, save, setStatus }) {
  const [sec, setSec] = useState("intro");
  const fileRef = useRef(null);
  const edit = (fn) => { const n = JSON.parse(JSON.stringify(content)); fn(n); setContent(n); save(n); };
  const size = approxBytes(content);
  const SECTIONS = [{ id: "intro", label: "Opening" }, { id: "howto", label: "How to play" }, { id: "budget", label: "Budget" }]
    .concat(content.stages.map((s, i) => ({ id: "stage" + i, label: (i + 1) + ". " + s.title.slice(0, 22) })))
    .concat([{ id: "years", label: "The years" }, { id: "reveal", label: "The reveal" }, { id: "data", label: "Backup & reset" }]);
  const si = sec.startsWith("stage") ? parseInt(sec.slice(5), 10) : null;
  function exportJson() { const b = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "twentytwo-years-content.json"; a.click(); URL.revokeObjectURL(a.href); }
  async function importJson(e) { const f = e.target.files && e.target.files[0]; if (!f) return; try { const parsed = JSON.parse(await f.text()); setContent({ ...DEFAULT_CONTENT, ...parsed }); save({ ...DEFAULT_CONTENT, ...parsed }); setStatus("Imported"); } catch (x) { setStatus("Could not read that JSON"); } if (fileRef.current) fileRef.current.value = ""; }
  const R = content.reveal;

  return h("div", { style: { background: C.ed, minHeight: "100%" } },
    h("div", { style: { display: "grid", gridTemplateColumns: "230px minmax(0,1fr)", alignItems: "start" } },
      h("div", { style: { borderRight: `1px solid ${C.edLine}`, background: "#fff", minHeight: "100%", padding: "14px 0" } },
        SECTIONS.map((s) => h("button", { key: s.id, onClick: () => setSec(s.id), style: { display: "block", width: "100%", textAlign: "left", padding: "9px 16px", fontFamily: body, fontSize: 12.5, cursor: "pointer", border: "none", borderLeft: `3px solid ${sec === s.id ? C.oxide : "transparent"}`, background: sec === s.id ? "#F4F0E8" : "transparent", color: sec === s.id ? C.ink : C.inkSoft, fontWeight: sec === s.id ? 600 : 400 } }, s.label)),
        h("div", { style: { padding: "14px 16px", marginTop: 10, borderTop: `1px solid ${C.edLine}`, fontFamily: mono, fontSize: 10, color: C.inkSoft } }, "Content size ", h("strong", { style: { color: size > 4000000 ? C.oxide : C.safe } }, fmtBytes(size)))),
      h("div", { style: { padding: "22px 26px 60px", maxWidth: 760 } },
        sec === "intro" && h(Panel, { title: "Opening", note: "The first screen and the worker motif." },
          h(ImageField, { label: "Banner", value: content.meta.banner, onChange: (v) => edit((n) => { n.meta.banner = v; }) }),
          h(Field, { label: "Eyebrow", value: content.meta.eyebrow, onChange: (v) => edit((n) => { n.meta.eyebrow = v; }) }),
          h(Field, { label: "Title line 1", value: content.meta.title, onChange: (v) => edit((n) => { n.meta.title = v; }) }),
          h(Field, { label: "Title line 2", value: content.meta.title2, onChange: (v) => edit((n) => { n.meta.title2 = v; }) }),
          h(Field, { label: "Worker motif line (shown with the silhouette)", rows: 2, value: content.meta.motif, onChange: (v) => edit((n) => { n.meta.motif = v; }) }),
          h(Field, { label: "Intro paragraph 1", rows: 2, value: content.meta.intro1, onChange: (v) => edit((n) => { n.meta.intro1 = v; }) }),
          h(Field, { label: "Intro paragraph 2", rows: 2, value: content.meta.intro2, onChange: (v) => edit((n) => { n.meta.intro2 = v; }) }),
          h(Field, { label: "Intro paragraph 3", rows: 2, value: content.meta.intro3, onChange: (v) => edit((n) => { n.meta.intro3 = v; }) }),
          h(Field, { label: "The question (large)", rows: 2, value: content.meta.question, onChange: (v) => edit((n) => { n.meta.question = v; }) }),
          h(Field, { label: "Start button", value: content.meta.cta, onChange: (v) => edit((n) => { n.meta.cta = v; }) }),
          h(Field, { label: "Footnote", rows: 2, value: content.meta.footnote, onChange: (v) => edit((n) => { n.meta.footnote = v; }) })),
        sec === "howto" && h(Panel, { title: "How to play" },
          h(Field, { label: "Title", value: content.howto.title, onChange: (v) => edit((n) => { n.howto.title = v; }) }),
          content.howto.lines.map((l, i) => h(Field, { key: i, label: "Line " + (i + 1), value: l, onChange: (v) => edit((n) => { n.howto.lines[i] = v; }) })),
          h(Field, { label: "Button", value: content.howto.cta, onChange: (v) => edit((n) => { n.howto.cta = v; }) })),
        sec === "budget" && h(Panel, { title: "Budget", note: "A reference figure, not a hard limit." },
          h(Field, { label: "Label", value: content.budget.label, onChange: (v) => edit((n) => { n.budget.label = v; }) }),
          h(Field, { label: "Total budget (₹, numbers only)", mono: true, value: String(content.budget.total), onChange: (v) => edit((n) => { n.budget.total = parseInt(v.replace(/[^0-9]/g, ""), 10) || 0; }) }),
          h(Field, { label: "Base already committed — the rest of the house (₹)", mono: true, value: String(content.budget.base), onChange: (v) => edit((n) => { n.budget.base = parseInt(v.replace(/[^0-9]/g, ""), 10) || 0; }) })),
        si != null && h(Panel, { title: "Decision " + (si + 1), note: "Effects on the hidden model are fixed; you can edit all wording, cost and images." },
          h(ImageField, { label: "Stage reference image (banner, shown above the question)", value: content.stages[si].banner, onChange: (v) => edit((n) => { n.stages[si].banner = v; }) }),
          h(Field, { label: "Question", value: content.stages[si].title, onChange: (v) => edit((n) => { n.stages[si].title = v; }) }),
          h(Field, { label: "Prompt", rows: 3, value: content.stages[si].prompt, onChange: (v) => edit((n) => { n.stages[si].prompt = v; }) }),
          h(Field, { label: "What this is really about", rows: 2, value: content.stages[si].reallyAbout, onChange: (v) => edit((n) => { n.stages[si].reallyAbout = v; }) }),
          h(Field, { label: "Why? expander (leave blank to hide)", rows: 3, value: content.stages[si].why || "", onChange: (v) => edit((n) => { n.stages[si].why = v || null; }) }),
          h("div", { style: { fontFamily: mono, fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: C.oxide, margin: "22px 0 10px", borderTop: `1px solid ${C.edLine}`, paddingTop: 14 } }, "Options"),
          content.stages[si].options.map((o, oi) => h("div", { key: oi, style: { border: `1px solid ${C.edLine}`, background: "#fff", padding: 15, marginBottom: 14 } },
            h("div", { style: { fontFamily: mono, fontSize: 10, color: C.inkSoft, marginBottom: 10 } }, "OPTION " + o.key),
            h(ImageField, { label: "Reference image (shown on the option card)", value: o.img, maxW: 900, quality: 0.72, onChange: (v) => edit((n) => { n.stages[si].options[oi].img = v; }) }),
            h(Field, { label: "Label", value: o.label, onChange: (v) => edit((n) => { n.stages[si].options[oi].label = v; }) }),
            h(Field, { label: "Cost committed (₹, numbers only)", mono: true, value: String(o.cost), onChange: (v) => edit((n) => { n.stages[si].options[oi].cost = parseInt(v.replace(/[^0-9]/g, ""), 10) || 0; }) }),
            h(Field, { label: "Cost note (e.g. percentage breakdown; blank shows +₹ vs cheapest)", value: o.costNote || "", onChange: (v) => edit((n) => { n.stages[si].options[oi].costNote = v || null; }) }),
            h(Field, { label: "Today", rows: 2, value: o.today, onChange: (v) => edit((n) => { n.stages[si].options[oi].today = v; }) }),
            h(Field, { label: "Later", rows: 2, value: o.later, onChange: (v) => edit((n) => { n.stages[si].options[oi].later = v; }) })))),
        sec === "years" && h(Panel, { title: "The years pass", note: "Shown all at once as one block." },
          h(ImageField, { label: "Banner", value: content.years.banner, onChange: (v) => edit((n) => { n.years.banner = v; }) }),
          content.years.items.map((it, i) => h("div", { key: i, style: { display: "grid", gridTemplateColumns: "110px 1fr", gap: 10 } },
            h(Field, { label: "Label", value: it[0], onChange: (v) => edit((n) => { n.years.items[i][0] = v; }) }),
            h(Field, { label: "Text", value: it[1], onChange: (v) => edit((n) => { n.years.items[i][1] = v; }) }))),
          h(Field, { label: "Arrival", rows: 2, value: content.years.arrival, onChange: (v) => edit((n) => { n.years.arrival = v; }) }),
          h(Field, { label: "Operator's line", value: content.years.quote, onChange: (v) => edit((n) => { n.years.quote = v; }) }),
          h(Field, { label: "Button", value: content.years.cta, onChange: (v) => edit((n) => { n.years.cta = v; }) })),
        sec === "reveal" && h(Panel, { title: "The reveal" },
          h(Field, { label: "Header line 1", value: R.header1, onChange: (v) => edit((n) => { n.reveal.header1 = v; }) }),
          h(Field, { label: "Header line 2", rows: 2, value: R.header2, onChange: (v) => edit((n) => { n.reveal.header2 = v; }) }),
          ["safe", "difficult", "unsafe"].map((k) => h("div", { key: k, style: { border: `1px solid ${C.edLine}`, background: "#fff", padding: 15, marginBottom: 14 } },
            h("div", { style: { fontFamily: mono, fontSize: 10, color: C.oxide, marginBottom: 10, textTransform: "uppercase" } }, k + " outcome"),
            h(ImageField, { label: "Outcome image", value: R["img" + cap(k)], onChange: (v) => edit((n) => { n.reveal["img" + cap(k)] = v; }) }),
            h(Field, { label: "Tag", value: R.states[k].tag, onChange: (v) => edit((n) => { n.reveal.states[k].tag = v; }) }),
            h(Field, { label: "Body", rows: 3, value: R.states[k].body, onChange: (v) => edit((n) => { n.reveal.states[k].body = v; }) }),
            h(Field, { label: "Headline", value: R.states[k].headline, onChange: (v) => edit((n) => { n.reveal.states[k].headline = v; }) }),
            h(Field, { label: "Sub", rows: 2, value: R.states[k].sub, onChange: (v) => edit((n) => { n.reveal.states[k].sub = v; }) }),
            h(Field, { label: "What happened to the worker", rows: 3, value: R.worker[k], onChange: (v) => edit((n) => { n.reveal.worker[k] = v; }) }))),
          h(Field, { label: "Escalation beat (unsafe + no vent + no access)", rows: 3, value: R.worker.escalate, onChange: (v) => edit((n) => { n.reveal.worker.escalate = v; }) }),
          h(Field, { label: "Thought/actual — title", value: R.thoughtTitle, onChange: (v) => edit((n) => { n.reveal.thoughtTitle = v; }) }),
          R.thoughtRows.map((r, i) => h("div", { key: i, style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
            h(Field, { label: "Thought " + (i + 1), value: r[0], onChange: (v) => edit((n) => { n.reveal.thoughtRows[i][0] = v; }) }),
            h(Field, { label: "Actually " + (i + 1), value: r[1], onChange: (v) => edit((n) => { n.reveal.thoughtRows[i][1] = v; }) }))),
          h(Field, { label: "Trail — title", value: R.trailTitle, onChange: (v) => edit((n) => { n.reveal.trailTitle = v; }) }),
          h(Field, { label: "Mattered — title", value: R.matteredTitle, onChange: (v) => edit((n) => { n.reveal.matteredTitle = v; }) }),
          h(Field, { label: "Did-right — title", value: R.didRightTitle, onChange: (v) => edit((n) => { n.reveal.didRightTitle = v; }) }),
          R.didRight.map((d, i) => h("div", { key: i, style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
            h(Field, { label: "Did-right head " + (i + 1), value: d[0], onChange: (v) => edit((n) => { n.reveal.didRight[i][0] = v; }) }),
            h(Field, { label: "Did-right text " + (i + 1), value: d[1], onChange: (v) => edit((n) => { n.reveal.didRight[i][1] = v; }) }))),
          h(Field, { label: "System-broke — title", value: R.brokeTitle, onChange: (v) => edit((n) => { n.reveal.brokeTitle = v; }) }),
          h(Field, { label: "System-broke — intro", rows: 2, value: R.brokeIntro, onChange: (v) => edit((n) => { n.reveal.brokeIntro = v; }) }),
          h(Field, { label: "Final question", value: R.finalTitle, onChange: (v) => edit((n) => { n.reveal.finalTitle = v; }) }),
          h(Field, { label: "Final body", rows: 2, value: R.finalBody, onChange: (v) => edit((n) => { n.reveal.finalBody = v; }) }),
          h(Field, { label: "Motif payoff", rows: 3, value: R.motifPayoff, onChange: (v) => edit((n) => { n.reveal.motifPayoff = v; }) }),
          h("div", { style: { fontFamily: mono, fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: C.oxide, margin: "18px 0 10px" } }, "Field-note / op-ed"),
          h(Field, { label: "Note", rows: 2, value: R.oped.note, onChange: (v) => edit((n) => { n.reveal.oped.note = v; }) }),
          h(Field, { label: "Button label", value: R.oped.label, onChange: (v) => edit((n) => { n.reveal.oped.label = v; }) }),
          h(Field, { label: "URL (blank hides the button)", mono: true, value: R.oped.url, onChange: (v) => edit((n) => { n.reveal.oped.url = v; }) }),
          h(Field, { label: "Credits", rows: 3, value: R.credits, onChange: (v) => edit((n) => { n.reveal.credits = v; }) })),
        sec === "data" && h(Panel, { title: "Backup & reset", note: "Edits save automatically. Export to move content or deploy it." },
          h("div", { style: { display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 } },
            h(Btn, { onClick: exportJson }, "Export content JSON"),
            h(Btn, { tone: "ghost", onClick: () => fileRef.current && fileRef.current.click() }, "Import JSON"),
            h("input", { ref: fileRef, type: "file", accept: "application/json", onChange: importJson, style: { display: "none" } })),
          h(Btn, { tone: "oxide", onClick: () => { if (window.confirm("Reset all content to defaults?")) { setContent(DEFAULT_CONTENT); save(DEFAULT_CONTENT); } } }, "Reset everything to defaults")))));
}

ReactDOM.createRoot(document.getElementById('root')).render(h(TwentyTwoYearsV2, null));

import {
  pilots,
  utc,
  totals,
  split,
  edit,
  plan,
  adjust,
  status,
} from "./core.mjs";
const $ = (id) => document.getElementById(id);
const key = "aviation-toolbox:rest-calculator:state:v1";
const date = (m) => new Date(m * 60000).toISOString().slice(0, 10);
const time = (m) => new Date(m * 60000).toISOString().slice(11, 16);
const pad = (n) => String(n).padStart(2, "0");
const duration = (n) =>
  Number.isFinite(n) && n >= 0
    ? pad(Math.floor(n / 60)) + ":" + pad(n % 60)
    : "—";
const fresh = () => ({
  day: date(Date.now() / 60000),
  ato: "",
  eta: "",
  counts: [1, 1, 1],
  names: ["", "", ""],
  manual: {},
  offsets: [15, 15, 15],
  final: 30,

  history: [],
  active: false,
});
let d = fresh(),
  base = null, // Saved active inputs while d holds a replacement draft.
  active,
  draft,
  live = false,
  damaged = false;
function clockInput(value) {
  return value.replace(/^(\d{2})(\d{2})$/, "$1:$2");
}
function arrivalAfter(start, value) {
  const end = utc(date(start), clockInput(value));
  if (end === start) throw Error("Identical ATO and ETA are ambiguous.");
  return end < start ? end + 1440 : end;
}
function calculate() {
  const now = Date.now() / 60000;
  let start = utc(d.active ? d.day : date(now), clockInput(d.ato));
  if (!d.active && start > now) start -= 1440;
  return [start, arrivalAfter(start, d.eta)];
}
function initial() {
  return plan(...calculate(), d.counts, d.manual, d.offsets, d.final);
}
function save() {
  if (damaged) return;
  try {
    localStorage.setItem(
      key,
      JSON.stringify(base ? { ...base, pending: d } : d),
    );
    $("storage").textContent = "";
  } catch {
    $("storage").textContent = "Storage unavailable. Changes may be lost.";
  }
}
function validate(data) {
  // Plans saved before 1.2.0 have no optional names.
  if (
    !Array.isArray(data.names) ||
    data.names.length !== 3 ||
    !data.names.every((n) => typeof n === "string" && n.length <= 10)
  )
    data.names = fresh().names;
  if (
    !["day", "ato", "eta"].every((k) => typeof data[k] === "string") ||
    Object.getPrototypeOf(data.manual) !== Object.prototype ||
    !Object.keys(data.manual).every(
      (k) =>
        ["0", "1", "2"].includes(k) && data.manual[k].length === data.counts[k],
    ) ||
    !Object.entries(fresh()).every(([k, v]) => typeof data[k] === typeof v) ||
    !Array.isArray(data.history) ||
    !data.manual ||
    ![data.counts, data.offsets].every(
      (a) => Array.isArray(a) && a.length === 3,
    ) ||
    !data.counts.every((n) => [1, 2, 3].includes(n)) ||
    ![...data.offsets, data.final].every(
      (n) => n === null || Number.isFinite(n),
    ) ||
    !Object.values(data.manual).every(
      (a) =>
        Array.isArray(a) && a.every((n) => n === null || Number.isFinite(n)),
    )
  )
    throw Error();
}
try {
  const raw = localStorage.getItem(key);
  if (raw !== null) {
    const data = JSON.parse(raw);
    validate(data);
    delete data.light;
    const pending = data.pending;
    delete data.pending;
    d = data;
    if (d.active) {
      active = d.history.reduce((p, h) => adjust(p, h.eta, h.now), initial());
      live = true;
      if (pending) {
        try {
          validate(pending);
          if (pending.active || pending.history.length) throw Error();
          base = d;
          d = pending;
        } catch {
          alert("Could not restore edits. The active plan is unchanged.");
        }
      }
    } else if (d.history.length) throw Error();
  }
} catch {
  d = fresh();
  damaged = true;
  $("storage").textContent =
    "Cannot restore saved data. Reset to discard it and enable saving.";
}
// Reapply selection after the browser places the caret on touch devices.
function selectValue(input) {
  if (!(input instanceof HTMLInputElement) || !input.value) return;
  const original = input.value;
  const select = () => {
    if (
      document.activeElement === input &&
      !input.disabled &&
      !input.readOnly &&
      input.value === original
    )
      input.select();
  };
  select();
  setTimeout(select, 0);
}
document.addEventListener("focusin", (event) => selectValue(event.target));
document.addEventListener("click", (event) => {
  if (event.detail > 0) selectValue(event.target);
});

$("reset").onclick = () => {
  d = fresh();
  base = null;
  damaged = false;
  active = null;
  live = false;
  save();
  render();
};
function field(label, id, value, type = "text", locked = false) {
  return (
    "<label>" +
    label +
    '<input inputmode="numeric" id="' +
    id +
    '" type="' +
    type +
    '" value="' +
    value +
    '" ' +
    (locked || d.active ? "disabled" : "") +
    "></label>"
  );
}
function escapeName(name) {
  return name
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
function restLabel(row) {
  const state = live && base ? base : d;
  const name = state.names[row.p];
  const suffix = row.id.slice(1);
  return name ? escapeName(name) + (suffix ? " " + suffix : "") : row.id;
}
let selectedPilot;
function editName(p) {
  selectedPilot = p;
  $("nameTitle").textContent = "Pilot " + pilots[p];
  $("pilotName").value = d.names[p];
  $("pilotName").placeholder = pilots[p];
  $("nameDialog").showModal();
  $("pilotName").select();
}
$("cancelName").onclick = () => $("nameDialog").close();
$("clearName").onclick = () => {
  $("pilotName").value = "";
  $("pilotName").focus();
};
$("nameForm").onsubmit = (event) => {
  event.preventDefault();
  d.names[selectedPilot] = $("pilotName").value.trim();
  $("nameDialog").close();
  refresh();
  $("crew")
    .querySelectorAll(".tag")
    [selectedPilot].focus({ preventScroll: true });
};
function configure() {
  let sums = [];
  $("flight").textContent = "—";
  try {
    const [a, e] = calculate();
    sums = totals(e - a);
    $("flight").textContent = duration(e - a);
  } catch {}
  $("crew").replaceChildren();
  $("bonusPilot").textContent = d.names[0] || pilots[0];
  pilots.forEach((position, p) => {
    const name = escapeName(d.names[p] || position);
    const count = d.counts[p],
      total = sums[p];
    const row = document.createElement("div");
    row.className = "row p" + p;
    row.innerHTML =
      '<button type="button" class="tag" aria-haspopup="dialog" aria-label="Edit pilot ' +
      position +
      " name: " +
      name +
      '">' +
      name +
      '</button><label>Rests<select aria-label="' +
      name +
      ' number of rests"><option>1</option><option>2</option><option>3</option></select></label><label>Total rest<output>' +
      duration(total) +
      "</output></label>" +
      field("Wake (min)", "offset" + p, d.offsets[p] ?? "");
    $("crew").append(row);
    row.querySelector("button").onclick = () => editName(p);
    const select = row.querySelector("select");
    select.value = count;
    select.disabled = d.active;
    select.onchange = () => {
      d.counts[p] = +select.value;
      delete d.manual[p];
      refresh();
    };
    $("offset" + p).oninput = (e) => {
      d.offsets[p] = number(e.target);
      evaluate();
    };
    if (count === 1 || !(total >= count)) return;
    const parts = d.manual[p] ?? split(total, count);
    const group = document.createElement("div");
    group.className = "parts";
    group.innerHTML = parts
      .map((n, i) =>
        field(
          name +
            (d.names[p] ? " " : "") +
            (i + 1) +
            (i === 0 && count === 3 ? " · auto" : ""),
          "part" + p + i,
          n === null ? "" : duration(n),
          "text",
          i === 0 && count === 3,
        ),
      )
      .join("");
    row.append(group);
    group.querySelectorAll("input").forEach((input, i) => {
      input.placeholder = "HH:MM";
      input.inputMode = "numeric";
      input.oninput = () => {
        const match = /^(\d{1,2}):?([0-5]\d)$/.exec(input.value);
        if (match && match[1].length === 2)
          input.value = match[1] + ":" + match[2];
        const auto = i === 0 ? 1 : 0;
        const values = edit(
          total,
          d.manual[p] ?? parts,
          i,
          match ? +match[1] * 60 + Number(match[2]) : null,
          auto,
        );
        d.manual[p] = values;
        $("part" + p + auto).value = duration(values[auto]);
        evaluate();
      };
    });
  });
}
function number(input) {
  return /^\d+$/.test(input.value) ? Number(input.value) : null;
}
function evaluate() {
  draft = null;
  try {
    draft = initial();
    $("error").textContent = "";
  } catch (e) {
    $("error").textContent =
      d.ato && d.eta
        ? e.message
        : "Enter ATO and ETA to calculate the schedule.";
  }
  $("activate").disabled = !draft || d.active || damaged;
  $("activate").textContent = d.active
    ? "Original plan locked · Select Edit Plan"
    : base
      ? "Apply Full Plan"
      : "Activate Rest Plan";
  if (!live) results(draft);
  save();
}
function refresh() {
  configure();
  evaluate();
}
for (const id of ["ato", "eta", "final"]) {
  $(id).oninput = () => {
    if (id === "final") {
      d.final = number($(id));
      evaluate();
      return;
    }
    if (
      Object.keys(d.manual).length &&
      !confirm(
        "Changing flight data restores default rest durations. Continue?",
      )
    ) {
      $(id).value = d[id];
      return;
    }
    d[id] = clockInput($(id).value);
    $(id).value = d[id];
    d.manual = {};
    refresh();
  };
}
$("edit").onclick = () => {
  if (!base) {
    base = d;
    d = structuredClone(base);
    d.active = false;
    d.history = [];
    d.eta = time(active.eta);
    if (clockInput(base.eta) !== d.eta) d.manual = {};
  } else if (!live) {
    d = base;
    base = null;
    live = true;
    render();
    return;
  }
  live = false;
  render();
};
$("activate").onclick = () => {
  base = null;
  active = initial();
  d.day = date(active.ato);
  d.active = true;
  live = true;
  render();
};
$("planning").onclick = () => {
  live = false;
  render();
};
$("live").onclick = () => {
  live = true;
  render();
};
$("newTime").oninput = () => {
  const value = clockInput($("newTime").value);
  $("applyEta").disabled =
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) || value === time(active.eta);
  $("conflict").textContent = "";
};
$("update").onsubmit = (e) => {
  e.preventDefault();
  if ($("applyEta").disabled) return;
  try {
    const h = {
      eta: arrivalAfter(active.ato, $("newTime").value),
      now: Date.now(),
    };
    const updated = adjust(active, h.eta, h.now);
    if (base) {
      if (
        !confirm(
          "Discard your pending edits and update ETA on the active plan?",
        )
      )
        return;
      d = base;
      base = null;
    }
    active = updated;
    d.history.push(h);
    save();
    render({ preserveScroll: true });
  } catch (e) {
    $("conflict").textContent = "ETA unchanged. " + e.message;
  }
};
function results(plan, now) {
  if (!plan) {
    $("results").innerHTML =
      "<section><h2>Rest Timeline</h2><small>Awaiting valid flight data and configuration</small></section><section><h2>Rest Schedule</h2>" +
      table("") +
      "</section>";
    return;
  }
  const { rows, ato } = plan,
    end = rows.at(-1).end;
  const percent = (m) => (100 * m) / (end - ato);
  const bar = rows
    .map(
      (r) =>
        '<span title="' +
        restLabel(r) +
        " · " +
        duration(r.duration) +
        '" class="bar p' +
        r.p +
        '" style="width:' +
        percent(r.duration) +
        '%">' +
        (percent(r.duration) >= 6 ? restLabel(r) : "") +
        "</span>",
    )
    .join("");
  const marker =
    now >= ato && now < end
      ? '<i style="left:' + percent(now - ato) + '%"></i>'
      : "";
  const body = rows
    .map(
      (r) =>
        '<tr class="' +
        (now >= r.end ? "done" : now >= r.start ? "current" : "") +
        '"><td><span class="tag p' +
        r.p +
        '">' +
        restLabel(r) +
        "</span></td>" +
        [duration(r.duration), time(r.start), time(r.wake), time(r.end)]
          .map((s) => "<td>" + s + "</td>")
          .join("") +
        "</tr>",
    )
    .join("");
  const timeline =
    '<section><h2>Rest Timeline</h2><div class="track">' +
    bar +
    marker +
    '</div><div class="line"><small>' +
    time(ato) +
    " UTC</small><small>" +
    rows.map((r) => "<span>" + restLabel(r) + "</span>").join(" · ") +
    "</small><small>" +
    time(end) +
    " UTC</small></div></section>";
  $("liveTimeline").innerHTML = live ? timeline : "";
  $("results").innerHTML =
    (live ? "" : timeline) +
    "<section><h2>Rest Schedule · UTC</h2>" +
    table(body) +
    "</section>";
}
function table(body) {
  const named = (live && base ? base : d).names.some(Boolean);
  return (
    (named ? '<table class="named">' : "<table>") +
    "<thead><tr><th>Rest</th><th>Duration</th><th>Start</th><th>Wake-up</th><th>End</th></tr></thead><tbody>" +
    body +
    "</tbody></table>"
  );
}
function tick() {
  const ms = Date.now();
  $("clock").textContent = new Date(ms).toISOString().slice(11, 19) + " UTC";
  if (!live) return;
  const { current: r, next, complete, phase, seconds } = status(active, ms);
  const last = active.rows.at(-1);
  const heading = complete
    ? "FLIGHT COMPLETE"
    : r
      ? restLabel(r) + (phase ? " — WAKE-UP PHASE" : " — ON REST")
      : next
        ? "BEFORE TAKEOFF"
        : "REST SCHEDULE COMPLETE";
  const label = !r
    ? next
      ? "UNTIL ATO"
      : "UNTIL ETA"
    : phase
      ? "UNTIL REST END"
      : next
        ? "NEXT WAKE-UP"
        : "FINAL WAKE-UP";
  const metric = (name, value) =>
    "<small>" + name + "<strong>" + value + "</strong></small>";
  $("hero").className = phase ? "phase" : "";
  $("hero").innerHTML =
    "<h2>" +
    heading +
    "</h2>" +
    (complete
      ? ""
      : "<small>" +
        label +
        "</small><b>" +
        duration(Math.floor(seconds / 60)) +
        ":" +
        pad(seconds % 60) +
        '</b><div class="grid">' +
        metric("Wake-up", r ? time(r.wake) : "—") +
        metric("Rest end", r ? time(r.end) : "—") +
        metric("Next pilot", next ? restLabel(next) : "—") +
        "</div>");
  $("warning").textContent =
    last.end !== active.eta
      ? "No future rests. The fixed schedule ends at " +
        time(last.end) +
        ". Final wake-up follows ETA at " +
        time(last.wake) +
        " UTC. Check timing conflict."
      : "";
  results(active, complete ? Infinity : ms / 60000);
}
function render({ preserveScroll = false } = {}) {
  if (!preserveScroll) window.scrollTo(0, 0);

  $("edit").hidden = !active;
  $("edit").textContent = base
    ? live
      ? "Resume Edit"
      : "Cancel Edit"
    : "Edit Plan";
  $("planning").textContent = base ? "Draft" : "Planning";
  $("draft").hidden = live;
  $("monitor").hidden = !live;
  if (live) $("liveSchedule").append($("results"));
  else $("monitor").after($("results"));
  $("live").disabled = !active;
  $("planning").setAttribute("aria-pressed", !live);
  $("live").setAttribute("aria-pressed", live);
  for (const id of ["ato", "eta", "final"]) {
    $(id).value = d[id] ?? "";
    $(id).disabled = d.active;
  }
  if (live) {
    $("applyEta").disabled = true;
    $("newTime").value = time(active.eta);
    $("conflict").textContent = "";
  }
  refresh();
  tick();
}
render();
setInterval(tick, 1000);
document.addEventListener("visibilitychange", tick);
window.addEventListener("pageshow", tick);
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("./sw.js", { scope: "./" })
    .then(() => navigator.serviceWorker.ready)
    .then(() => ($("offline").textContent = "· Offline ready"))
    .catch(() => ($("offline").textContent = "· Offline setup failed"));
}

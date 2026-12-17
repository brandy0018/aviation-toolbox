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
  manual: {},
  offsets: [15, 15, 15],
  final: 30,
  light: false,
  history: [],
  active: false,
});
let d = fresh(),
  active,
  draft,
  live = false,
  damaged = false;
function clockInput(value) {
  return value.replace(/^(\d{2})(\d{2})$/, "$1:$2");
}
function calculate() {
  const start = utc(d.day, clockInput(d.ato));
  let end = utc(d.day, clockInput(d.eta));
  if (end < start) end += 1440;
  if (end === start) throw Error("Identical ATO and ETA are ambiguous.");
  return [start, end];
}
function initial() {
  return plan(...calculate(), d.counts, d.manual, d.offsets, d.final);
}
function save() {
  if (damaged) return;
  try {
    localStorage.setItem(key, JSON.stringify(d));
    $("storage").textContent = "";
  } catch {
    $("storage").textContent = "Storage unavailable. Changes may be lost.";
  }
}
try {
  const raw = localStorage.getItem(key);
  if (raw !== null) {
    const data = JSON.parse(raw);
    if (
      !["day", "ato", "eta"].every((k) => typeof data[k] === "string") ||
      Object.getPrototypeOf(data.manual) !== Object.prototype ||
      !Object.keys(data.manual).every(
        (k) =>
          ["0", "1", "2"].includes(k) &&
          data.manual[k].length === data.counts[k],
      ) ||
      !Object.keys(d).every((k) => typeof data[k] === typeof d[k]) ||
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
    d = data;
    if (d.active) {
      active = d.history.reduce((p, h) => adjust(p, h.eta, h.now), initial());
      live = true;
    } else if (d.history.length) throw Error();
  }
} catch {
  d = fresh();
  damaged = true;
  $("storage").textContent =
    "Cannot restore saved data. Reset to discard it and enable saving.";
}
function theme() {
  document.documentElement.classList.toggle("light", d.light);
  $("theme").textContent = d.light ? "Dark mode" : "Light mode";
}
$("theme").onclick = () => {
  d.light = !d.light;
  theme();
  save();
};
$("reset").onclick = () => {
  if (
    !confirm(
      "Delete the saved plan, including any active schedule, and start a new flight?",
    )
  )
    return;
  d = { ...fresh(), light: d.light };
  damaged = false;
  active = null;
  live = false;
  save();
  render();
};
function field(label, id, value, type = "number", locked = false) {
  return (
    "<label>" +
    label +
    '<input id="' +
    id +
    '" type="' +
    type +
    '" value="' +
    value +
    '" ' +
    (locked || active ? "disabled" : "") +
    "></label>"
  );
}
function configure() {
  let sums = [];
  $("flight").textContent = "—";
  $("arrival").textContent = "";
  try {
    const [a, e] = calculate();
    sums = totals(e - a);
    $("flight").textContent = duration(e - a);
    $("arrival").textContent = "ETA " + date(e);
  } catch {}
  $("crew").replaceChildren();
  pilots.forEach((name, p) => {
    const count = d.counts[p],
      total = sums[p];
    const row = document.createElement("div");
    row.className = "row p" + p;
    row.innerHTML =
      '<span class="tag">' +
      name +
      '</span><label>Rests<select aria-label="' +
      name +
      ' number of rests"><option>1</option><option>2</option><option>3</option></select></label><label>Total rest<output>' +
      duration(total) +
      "</output></label>" +
      field("Wake (min)", "offset" + p, d.offsets[p] ?? "");
    $("crew").append(row);
    const select = row.querySelector("select");
    select.value = count;
    select.disabled = !!active;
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
          name + (i + 1) + (i === 0 && count === 3 ? " · auto" : ""),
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
  return input.value === "" ? null : Number(input.value);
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
  $("activate").disabled = !draft || !!active || damaged;
  $("activate").textContent = active
    ? "Original plan locked · Update ETA in Live"
    : "Activate Rest Plan";
  if (!live) results(draft);
  save();
}
function refresh() {
  configure();
  evaluate();
}
for (const id of ["day", "ato", "eta", "final"]) {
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
$("activate").onclick = () => {
  active = draft;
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
$("update").onsubmit = (e) => {
  e.preventDefault();
  try {
    const h = {
      eta: utc($("newDay").value, clockInput($("newTime").value)),
      now: Date.now(),
    };
    active = adjust(active, h.eta, h.now);
    d.history.push(h);
    save();
    render();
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
        r.id +
        " · " +
        duration(r.duration) +
        '" class="bar p' +
        r.p +
        '" style="width:' +
        percent(r.duration) +
        '%">' +
        (percent(r.duration) >= 6 ? r.id : "") +
        "</span>",
    )
    .join("");
  const marker =
    now >= ato && now < end
      ? '<i style="left:' + percent(now - ato) + '%"></i>'
      : "";
  const stamp = (m) => {
    const diff = Math.floor(m / 1440) - Math.floor(ato / 1440);
    return (
      time(m) + (diff ? "<sup>" + (diff > 0 ? "+" : "") + diff + "</sup>" : "")
    );
  };
  const body = rows
    .map(
      (r) =>
        '<tr class="' +
        (now >= r.end ? "done" : now >= r.start ? "current" : "") +
        '"><td><span class="tag p' +
        r.p +
        '">' +
        r.id +
        "</span></td>" +
        [duration(r.duration), stamp(r.start), stamp(r.wake), stamp(r.end)]
          .map((s) => "<td>" + s + "</td>")
          .join("") +
        "</tr>",
    )
    .join("");
  $("results").innerHTML =
    '<section><h2>Rest Timeline</h2><div class="track">' +
    bar +
    marker +
    '</div><div class="line"><small>' +
    time(ato) +
    " UTC</small><small>" +
    rows.map((r) => r.id).join(" · ") +
    "</small><small>" +
    time(end) +
    " UTC</small></div></section><section><h2>Rest Schedule · UTC</h2>" +
    table(body) +
    "</section>";
}
function table(body) {
  return (
    "<table><thead><tr><th>Rest</th><th>Duration</th><th>Start</th><th>Wake-up</th><th>End</th></tr></thead><tbody>" +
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
      ? r.id + (phase ? " — WAKE-UP PHASE" : " — ON REST")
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
        metric("Next pilot", next?.id ?? "—") +
        "</div>");
  $("warning").textContent =
    last.end !== active.eta
      ? "No future rests. The fixed schedule ends at " +
        date(last.end) +
        " " +
        time(last.end) +
        ". Final wake-up follows ETA at " +
        date(last.wake) +
        " " +
        time(last.wake) +
        " UTC. Check timing conflict."
      : "";
  results(active, complete ? Infinity : ms / 60000);
}
function render() {
  window.scrollTo(0, 0);
  if (!live && $("awake").getAttribute("aria-pressed") === "true")
    $("awake").click();
  theme();
  $("draft").hidden = live;
  $("monitor").hidden = !live;
  $("live").disabled = !active;
  $("planning").setAttribute("aria-pressed", !live);
  $("live").setAttribute("aria-pressed", live);
  for (const id of ["day", "ato", "eta", "final"]) {
    $(id).value = d[id] ?? "";
    $(id).disabled = !!active;
  }
  if (live) {
    $("times").innerHTML = ["ato", "eta"]
      .map(
        (k) =>
          '<div class="line"><small>' +
          k.toUpperCase() +
          " · " +
          date(active[k]) +
          "</small><strong>" +
          time(active[k]) +
          "</strong></div>",
      )
      .join("");
    $("newDay").value = date(active.eta);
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
if (navigator.wakeLock) {
  const button = $("awake");
  let lock;
  button.hidden = false;
  button.onclick = async () => {
    try {
      if (lock) return await lock.release();
      lock = await navigator.wakeLock.request("screen");
      button.setAttribute("aria-pressed", "true");
      button.textContent = "Screen awake · Release";
      lock.addEventListener("release", () => {
        lock = null;
        button.setAttribute("aria-pressed", "false");
        button.textContent = "Keep screen awake";
      });
    } catch {
      button.textContent = "Screen lock unavailable · Retry";
    }
  };
}

export const pilots = ["W", "X", "V"];
function check(ok, message) {
  if (!ok) throw Error(message);
}
export function utc(day, time) {
  const stamp = day + "T" + time;
  const ms = Date.parse(stamp + "Z");
  check(
    Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 16) === stamp,
    "Enter a valid UTC date and time.",
  );
  return ms / 60000;
}
export function totals(minutes) {
  const x = Math.round((minutes - 60) / 3);
  return [minutes - 2 * x, x, x];
}
export function split(total, count) {
  check([1, 2, 3].includes(count), "Choose one to three rests.");
  check(total >= count, "Insufficient time for positive rest periods.");
  const first = total - 90 * (count - 1);
  return Array.from({ length: count }, (_, i) =>
    first > 0
      ? i
        ? 90
        : first
      : Math.floor(total / count) + Number(i < total % count),
  );
}
export function edit(total, parts, index, value, auto) {
  const result = parts.slice();
  result[index] = value;
  result[auto] =
    total - result.reduce((s, n, i) => (i === auto ? s : s + n), 0);
  return result;
}
function schedule(start, items, offsets, final) {
  return items.map(({ id, p, duration }, i) => {
    check(
      Number.isSafeInteger(duration) && duration > 0,
      id + ": enter a positive duration in whole minutes.",
    );
    const end = start + duration;
    const offset = i === items.length - 1 ? final : offsets[p];
    check(offset <= duration, id + ": wake-up falls before rest start.");
    const row = { id, p, duration, start, end, wake: end - offset };
    start = end;
    return row;
  });
}
export function plan(ato, eta, counts, manual, offsets, final) {
  check(
    Number.isSafeInteger(eta) && Number.isSafeInteger(ato) && eta > ato,
    "ETA must follow ATO. Check UTC dates.",
  );
  check(
    counts.length === 3 && counts[2] >= Math.max(...counts),
    "V must have the final rest period.",
  );
  check(
    offsets.length === 3 &&
      [...offsets, final].every((n) => Number.isSafeInteger(n) && n >= 0),
    "Enter non-negative offsets in whole minutes.",
  );
  const parts = totals(eta - ato).map((total, p) => {
    const defaults = split(total, counts[p]);
    const values = manual[p] ?? defaults;
    check(
      values.length === counts[p] &&
        values.reduce((s, n) => s + n, 0) === total,
      "Check individual rest durations.",
    );
    return values;
  });
  const items = [];
  for (let i = 0; i < 3; i++)
    pilots.forEach((name, p) => {
      if (i < counts[p])
        items.push({
          id: counts[p] === 1 ? name : name + (i + 1),
          p,
          duration: parts[p][i],
        });
    });
  return {
    ato,
    eta,
    offsets,
    final,
    rows: schedule(ato, items, offsets, final),
  };
}
export function status({ rows, eta }, ms) {
  const now = ms / 60000;
  const current = rows.find((r) => r.start <= now && now < r.end);
  const next = rows.find((r) => r.start > now);
  const complete = now >= eta;
  const phase = current && now >= current.wake;
  const target = complete
    ? now
    : current
      ? phase
        ? current.end
        : current.wake
      : (next?.start ?? eta);
  return {
    current,
    next,
    complete,
    phase,
    seconds: Math.max(0, Math.ceil((target * 60000 - ms) / 1000)),
  };
}
export function adjust(current, eta, now) {
  check(
    Number.isSafeInteger(now) &&
      Number.isSafeInteger(eta) &&
      eta > current.ato &&
      Number.isFinite(new Date(eta * 60000).getTime()),
    "Check the new UTC arrival date and time.",
  );
  const fixed = current.rows.filter((r) => r.start * 60000 <= now);
  const future = current.rows.slice(fixed.length);
  if (!future.length) {
    const last = fixed.at(-1);
    return {
      ...current,
      eta,
      rows: [...fixed.slice(0, -1), { ...last, wake: eta - current.final }],
    };
  }
  const start = fixed.at(-1)?.end ?? current.ato;
  const available = eta - start;
  check(available >= future.length, "Too little time after the fixed rests.");
  const sum = future.reduce((s, r) => s + r.duration, 0);
  const scaled = future.map((r) => ({
    ...r,
    duration: Math.floor((r.duration * available) / sum),
  }));
  const remaining = available - scaled.reduce((s, r) => s + r.duration, 0);
  if (remaining) distribute(scaled, future, remaining);
  return {
    ...current,
    eta,
    rows: fixed.concat(schedule(start, scaled, current.offsets, current.final)),
  };
}
// Agreed priority uses the current schedule, before scaling.
function distribute(scaled, future, remaining) {
  const indices = future.map((_, i) => i);
  indices.sort((a, b) => future[a].duration - future[b].duration || a - b);
  for (const i of indices.slice(0, remaining)) scaled[i].duration++;
}

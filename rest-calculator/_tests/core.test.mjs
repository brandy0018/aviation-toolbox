import test from "node:test";
import assert from "node:assert/strict";
import { totals, split, edit, plan, adjust, status, utc } from "../core.mjs";
const t = (s) => utc("2026-12-17", s);
const build = (counts = [2, 2, 2], offsets = [15, 15, 15]) =>
  plan(t("10:00"), t("22:30"), counts, {}, offsets, 30);
test("bonus and rounding", () => {
  for (const [m, w, x] of [
    [719, 279, 220],
    [720, 280, 220],
    [721, 281, 220],
    [722, 280, 221],
    [750, 290, 230],
  ])
    assert.deepEqual(totals(m), [w, x, x]);
});
test("splits", () => {
  for (const [n, ...parts] of [
    [280, 280],
    [280, 190, 90],
    [280, 100, 90, 90],
    [220, 40, 90, 90],
    [150, 50, 50, 50],
    [80, 40, 40],
    [80, 27, 27, 26],
  ])
    assert.deepEqual(split(n, parts.length), parts);
  assert.deepEqual(edit(280, [190, 90], 0, 120, 1), [120, 160]);
  assert.deepEqual(edit(280, [100, 90, 90], 2, 100, 0), [90, 90, 100]);
  assert.throws(() => split(2, 3));
});
test("all count triples", () => {
  for (let i = 0; i < 27; i++) {
    const c = [1 + (i % 3), 1 + (Math.floor(i / 3) % 3), 1 + Math.floor(i / 9)];
    if (c[2] < Math.max(...c)) assert.throws(() => build(c), /V must/);
    else {
      const { rows } = build(c, [1, 2, 3]);
      assert.equal(
        rows.length,
        c.reduce((a, b) => a + b),
      );
      rows.forEach((r, j) => {
        assert.equal(r.start, j ? rows[j - 1].end : t("10:00"));
        assert.equal(r.end - r.wake, j === rows.length - 1 ? 30 : r.p + 1);
      });
      assert.equal(rows.at(-1).end, t("22:30"));
    }
  }
});
test("reference schedule", () => {
  assert.deepEqual(
    build().rows.map((r) => [r.id, r.duration, r.start, r.wake, r.end]),
    [
      ["W1", 200, t("10:00"), t("13:05"), t("13:20")],
      ["X1", 140, t("13:20"), t("15:25"), t("15:40")],
      ["V1", 140, t("15:40"), t("17:45"), t("18:00")],
      ["W2", 90, t("18:00"), t("19:15"), t("19:30")],
      ["X2", 90, t("19:30"), t("20:45"), t("21:00")],
      ["V2", 90, t("21:00"), t("22:00"), t("22:30")],
    ],
  );
});
test("midnight, invalid inputs and offsets", () => {
  const a = t("22:00"),
    e = utc("2026-12-18", "10:00");
  assert.equal(plan(a, e, [1, 1, 1], {}, [0, 0, 0], 30).rows.at(-1).end, e);
  assert.throws(() => utc("2026-02-30", "00:00"));
  assert.throws(() => build([0, 1, 1]));
  assert.throws(() => build([2, 2, 2], [91, 0, 0]));
  assert.throws(() => plan(a, e, [2, 2, 2], { 0: [0, 280] }, [0, 0, 0], 0));
});
test("clock recovery and boundaries", () => {
  const at = (s, extra = 0) =>
    status(JSON.parse(JSON.stringify(build())), t(s) * 60000 + extra);
  assert.equal(at("12:05", 24000).seconds, 3576);
  assert.equal(at("13:05").phase, true);
  assert.equal(at("13:05").seconds, 900);
  assert.equal(at("13:20").current.id, "X1");
  assert.equal(at("21:30").seconds, 1800);
  assert.equal(at("22:00").phase, true);
  assert.equal(at("22:30").complete, true);
  assert.equal(at("23:00").seconds, 0);
});
test("ETA reference, earlier, later and repeated", () => {
  const original = build(),
    now = t("15:00") * 60000;
  const updated = adjust(original, t("22:00"), now);
  assert.deepEqual(
    updated.rows.map((r) => r.duration),
    [200, 140, 129, 84, 84, 83],
  );
  assert.deepEqual(updated.rows.slice(0, 2), original.rows.slice(0, 2));
  assert.equal(updated.rows.at(-1).end, t("22:00"));
  assert.equal(updated.rows.at(-1).wake, t("21:30"));
  const later = adjust(updated, t("22:01"), now);
  assert.deepEqual(
    later.rows.map((r) => r.duration),
    [200, 140, 129, 84, 84, 84],
  );
  assert.equal(adjust(original, t("23:30"), now).rows.at(-1).end, t("23:30"));
  assert.throws(() => adjust(original, t("15:43"), now));
  assert.throws(() => adjust(original, t("16:40"), now));
});
test("fixed final rest", () => {
  for (const eta of [t("22:00"), t("23:00")]) {
    const p = build(),
      q = adjust(p, eta, t("21:30") * 60000);
    assert.deepEqual(
      q.rows,
      p.rows.map((r, i) => (i === 5 ? { ...r, wake: eta - 30 } : r)),
    );
    assert.equal(q.eta, eta);
  }
});
test("only pilots with multiple rests have numbered labels", () => {
  const p = build([1, 2, 2]);
  const labels = ["W", "X1", "V1", "X2", "V2"];
  assert.deepEqual(
    p.rows.map((r) => r.id),
    labels,
  );
  assert.deepEqual(
    adjust(p, t("22:00"), t("15:00") * 60000).rows.map((r) => r.id),
    labels,
  );
});

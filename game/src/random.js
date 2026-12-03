// A tiny seeded random generator, so a screenshot seed always deals the same game.
export function mulberry32(seed) {
  let value = seed >>> 0;
  return function random() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seed from the page's ?seed=, or a fresh one from the clock. */
export function seedFromQuery(search) {
  const params = new URLSearchParams(search);
  const raw = Number.parseInt(params.get('seed') ?? '', 10);
  if (Number.isInteger(raw) && raw > 0) return raw;
  return Math.floor(Math.random() * 2147483647) + 1;
}

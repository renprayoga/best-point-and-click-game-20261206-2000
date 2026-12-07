// Warung Kopi Hantu — random.js
// One job: a tiny seeded RNG (mulberry32) so stars, fireflies and steam
// sit in exactly the same place on every run and every screenshot.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick `count` points inside a rectangle, deterministically.
export function scatter(seed, count, x, y, w, h) {
  const rand = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({ x: x + rand() * w, y: y + rand() * h, r: 0.6 + rand() * 1.8, p: rand() * Math.PI * 2 });
  }
  return points;
}

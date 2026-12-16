// Two events x and y in a position-time diagram, and the light cone of x for a metric with a given speed of light.
// No access to the page, so that node can import this file.
// The event x is at the origin. The event y is at the position dx and the time dt.
// A metric is given by c, the speed of light in the coordinates of the diagram: its light cone is the pair of lines dx = ±c dt.
export const EPS = 1e-9;
// The interval between x and y, with the sign convention of the tutorial: Δs² = −(c Δt)² + Δx².
export const interval = (dx, dt, c) => dx * dx - (c * dt) * (c * dt);
// sign: −1, 0 or +1, the sign of Δs². sep: "timelike", "lightlike", "spacelike", or "same" if y is the event x.
// where: "future" (y is in or on the future light cone of x), "past" (in or on the past light cone), "outside", or "same".
// on: true if y is exactly on the light cone.
export function classify(dx, dt, c) {
  const s2 = interval(dx, dt, c);
  if (dx === 0 && dt === 0) return { s2: 0, sign: 0, sep: "same", where: "same", on: false };
  const scale = dx * dx + (c * dt) * (c * dt);
  if (Math.abs(s2) <= EPS * scale) return { s2: 0, sign: 0, sep: "lightlike", where: dt > 0 ? "future" : "past", on: true };
  if (s2 > 0) return { s2, sign: 1, sep: "spacelike", where: "outside", on: false };
  return { s2, sign: -1, sep: "timelike", where: dt > 0 ? "future" : "past", on: false };
}
// Which event can influence which, as a sentence part.
export function influence(where) {
  return where === "future" ? "x can influence y" : where === "past" ? "y can influence x" : where === "outside" ? "neither event can influence the other" : "y is the event x";
}
// Two metrics agree if they give the same answer to the question of which event can influence which.
export const agree = (a, b) => a.where === b.where;

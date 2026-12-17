// Checks of the functions of the toy model "Two light cones" (Section 5.1). Run: node tools/test_twocones.mjs
import { interval, classify, influence, agree } from "../site/twocones/physics.js";
const fails = [];
let n = 0;
const is = (name, x, y) => { n++; if (x !== y) fails.push(name + ": " + x + " (expected " + y + ")"); };
const cls = (name, dx, dt, c, sep, where, sign, on = false) => {
  const k = classify(dx, dt, c);
  is(name + " separation", k.sep, sep); is(name + " where", k.where, where); is(name + " sign", k.sign, sign); is(name + " on the cone", k.on, on);
  is(name + " sign of the interval", Math.sign(k.s2), sign);
};
// The example of the review (Figure fig:twocones): y = (1.5, 1.0).
// Metric 1: cone lines through (2.4, 2.4), speed of light 1. y is outside, spacelike separation, no influence.
// Metric 2: cone lines through (4.8, 2.4), speed of light 2. y is inside, timelike separation, x can influence y.
is("review example, metric 1 interval", interval(1.5, 1, 1), 1.25);
is("review example, metric 2 interval", interval(1.5, 1, 2), -1.75);
cls("review example, metric 1", 1.5, 1, 1, "spacelike", "outside", 1);
cls("review example, metric 2", 1.5, 1, 2, "timelike", "future", -1);
is("review example, metric 1 influence", influence(classify(1.5, 1, 1).where), "neither event can influence the other");
is("review example, metric 2 influence", influence(classify(1.5, 1, 2).where), "x can influence y");
is("review example, the two metrics disagree", agree(classify(1.5, 1, 1), classify(1.5, 1, 2)), false);
// Both signs of the time and of the position.
cls("later, inside", 0.5, 1.5, 1, "timelike", "future", -1);
cls("later, inside, left", -0.5, 1.5, 1, "timelike", "future", -1);
cls("earlier, inside", 0.5, -1.5, 1, "timelike", "past", -1);
cls("earlier, outside for speed 1", -1.5, -1, 1, "spacelike", "outside", 1);
cls("earlier, inside for speed 2", -1.5, -1, 2, "timelike", "past", -1);
is("earlier: influence", influence(classify(-1.5, -1, 2).where), "y can influence x");
is("earlier: the two metrics disagree", agree(classify(-1.5, -1, 1), classify(-1.5, -1, 2)), false);
cls("same time", 1, 0, 2, "spacelike", "outside", 1);
cls("same position, later", 0, 1, 0.3, "timelike", "future", -1);
cls("same position, earlier", 0, -1, 0.3, "timelike", "past", -1);
// y exactly on a cone.
cls("on the cone, speed 1, later", 1, 1, 1, "lightlike", "future", 0, true);
cls("on the cone, speed 1, earlier, left", -1, -1, 1, "lightlike", "past", 0, true);
cls("on the cone, speed 2", 2, 1, 2, "lightlike", "future", 0, true);
cls("on the cone, speed 0.3", 0.3, -1, 0.3, "lightlike", "past", 0, true);
cls("on the cone, speed 0.7, grid values", 0.7 * 1.5, 1.5, 0.7, "lightlike", "future", 0, true);
cls("next to the cone, inside", 0.95, 1, 1, "timelike", "future", -1);
cls("next to the cone, outside", 1.05, 1, 1, "spacelike", "outside", 1);
is("on the cone: influence", influence(classify(1, 1, 1).where), "x can influence y");
// A narrower cone for B: inside for speed 1, outside for speed 0.5.
cls("narrow cone, speed 1", 0.75, 1, 1, "timelike", "future", -1);
cls("narrow cone, speed 0.5", 0.75, 1, 0.5, "spacelike", "outside", 1);
// Agreement.
is("inside both", agree(classify(0.5, 1.5, 1), classify(0.5, 1.5, 2)), true);
is("outside both", agree(classify(2.5, 0.5, 1), classify(2.5, 0.5, 2)), true);
is("equal speeds agree", agree(classify(1.5, 1, 1), classify(1.5, 1, 1)), true);
is("on one cone and inside the other: same answer", agree(classify(1, 1, 1), classify(1, 1, 2)), true);
// The whole grid of the page: no NaN, and the classification agrees with a direct comparison of |dx| and c|dt|.
for (let c = 0.3; c <= 2.0001; c += 0.01) for (let i = -55; i <= 55; i++) for (let j = -40; j <= 40; j++) {
  const dx = i / 20, dt = j / 20, cc = Math.round(c * 100) / 100, k = classify(dx, dt, cc);
  if (Number.isNaN(k.s2)) { is("NaN at " + [dx, dt, cc], true, false); continue; }
  if (!i && !j) { is("same event", k.where, "same"); continue; }
  const a = Math.abs(i) * 100, b = Math.round(cc * 100) * Math.abs(j);       // exact integers: |dx| and c|dt| times 2000
  const want = a > b ? "outside" : j > 0 ? "future" : "past";
  if (k.where !== want || k.on !== (a === b)) is("grid " + [dx, dt, cc], k.where + " " + k.on, want + " " + (a === b)); else n++;
}
if (fails.length) { console.log(fails.length + " of " + n + " checks failed"); for (const f of fails) console.log("FAIL " + f); process.exit(1); }
console.log("all passed (" + n + " checks)");

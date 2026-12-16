// Checks of site/curvature/geom.js.   Run:  node tools/test_geom.mjs
import fs from "node:fs";
import { Surface, SURFACES, geomAt, geodesic, triangle, pointValues, geodesicPair, V } from "../site/curvature/geom.js";

let fails = 0;
const close = (name, got, want, tol) => {
  const ok = Math.abs(got - want) <= tol * (1 + Math.abs(want));
  if (!ok) { fails++; console.log("FAIL", name, got, want); }
  return ok;
};

// 1. numeric g, Gamma, K against the closed formulas of gen_formulas.py
const fx = JSON.parse(fs.readFileSync(new URL("./fixtures.json", import.meta.url)));
const PMAP = { r_0: "r0", alpha: "alpha", a: "a", b: "b", c: "c", k: "k" };
let n1 = 0;
for (const t of fx) {
  const [sid, cid] = t.key.split(":");
  const S = new Surface(sid);
  for (const [k, v] of Object.entries(t.params)) S.p[PMAP[k]] = k === "alpha" ? v * 180 / Math.PI : v;
  const uc = S.def.charts.find((c) => c.id === cid);
  if (!uc) { fails++; console.log("FAIL no chart", t.key); continue; }
  const gm = geomAt(S.fUser(uc), t.x[0], t.x[1]);
  for (let i = 0; i < 3; i++) close(t.key + " g" + i, gm.g[i], t.g[i], 2e-5);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) close(t.key + " Gam" + i + j + k, gm.Gam[i][j][k], t.gam[i][j][k], 2e-5);
  close(t.key + " K", gm.K, t.K, 5e-5);
  // round trip of the chart maps
  const x2 = uc.fromP(uc.toP(t.x, S.p), S.p);
  close(t.key + " roundtrip0", x2[0], t.x[0], 1e-9); close(t.key + " roundtrip1", x2[1], t.x[1], 1e-9);
  n1++;
}
console.log("fixtures compared:", n1);

// 2. the triangle of the text: pole and two points of the equator, 90 degrees apart
{
  const S = new Surface("sphere");
  const T = triangle(S, [[0, 0, 1], [1, 0, 0], [0, 1, 0]]);
  const deg = T.angles.map((a) => a * 180 / Math.PI);
  console.log("sphere octant: angles", deg.map((d) => d.toFixed(4)).join(", "), "sum", (T.sum * 180 / Math.PI).toFixed(4),
    "excess", (T.sum - Math.PI).toFixed(6), "int K dA", T.intK.toFixed(6), "area", T.area.toFixed(5));
  close("octant sum", T.sum, 1.5 * Math.PI, 1e-4);
  close("octant intK", T.intK, Math.PI / 2, 1e-3);
  close("octant area", T.area, Math.PI / 2 * S.p.r0 ** 2, 1e-3);
}
// 3. plane and cone: angle sum 180 degrees
for (const [id, Ps] of [["plane", [[-1, -1], [1.5, -0.5], [0, 1.4]]], ["cone", [[1, 0.2], [2.2, 0.9], [1.5, -0.8]]], ["cylinder", [[0.2, -1], [1.5, 0.3], [-0.9, 1.1]]]]) {
  const T = triangle(new Surface(id), Ps);
  console.log(id, "triangle sum (deg)", (T.sum * 180 / Math.PI).toFixed(4), "int K dA", T.intK.toExponential(2));
  close(id + " sum", T.sum, Math.PI, 1e-4);
}
// 4. Gauss-Bonnet on curved, deformed surfaces: excess = integral of K
for (const [id, Ps, bump] of [
  ["egg", [[0, 0, 1], [1, 0, 0], [0, 1, 0]], false],
  ["saddle", [[-1, -1], [1.2, -0.6], [0, 1.2]], false],
  ["torus", [[0.2, 0.3], [1.0, 1.2], [0.1, 1.6]], false],
  ["sphere", [V.unit([1, 0.2, 0.3]), V.unit([0.3, 1, 0.2]), V.unit([0.2, 0.3, 1])], true],
  ["plane", [[-1, -1], [1.5, -0.5], [0, 1.4]], true],
]) {
  const S = new Surface(id);
  if (bump) S.addBump(S.def.sphereType ? V.unit([1, 1, 1]) : [0.2, 0], 0.3, 0.4);
  const T = triangle(S, Ps);
  if (T.error) { fails++; console.log("FAIL", id, T.error); continue; }
  console.log(id + (bump ? " + bump" : ""), "excess", (T.sum - Math.PI).toFixed(5), "int K dA", T.intK.toFixed(5));
  close(id + " gauss-bonnet", T.sum - Math.PI, T.intK, 3e-3);
}
// 5. geodesics: great circle returns to its start; straight line in the plane
{
  const S = new Surface("sphere");
  const g = geodesic(S, [1, 0, 0], [0, 1, 1], 2 * Math.PI * S.p.r0);
  console.log("great circle: end to start distance", V.len(V.sub(g.endX, g.pts[0])).toExponential(2), "ended", g.ended);
  close("great circle", V.len(V.sub(g.endX, g.pts[0])), 0, 1e-4);
  const P = new Surface("plane");
  const g2 = geodesic(P, [-1, -1], [1, 0.5, 0], 2);
  close("plane line x", g2.endX[0], -1 + 2 * 2 / Math.sqrt(5), 1e-6); close("plane line y", g2.endX[1], -1 + 2 / Math.sqrt(5), 1e-6);
  // two travelers from the equator heading north meet at the pole
  const pr = geodesicPair(S, [1, 0, 0], [0, 0, 1], Math.PI / 2 * S.p.r0, 0.2);
  console.log("travelers: separation start", pr.seps[0].toFixed(4), "end", pr.seps[pr.seps.length - 1].toExponential(2));
  close("travelers start", pr.seps[0], 2 * S.p.r0 * Math.sin(0.2 / S.p.r0 / 2), 1e-4);
  close("travelers end", pr.seps[pr.seps.length - 1], 0, 1e-3);
}
// 6. K is the same in every chart of a surface, also after a deformation
for (const id of Object.keys(SURFACES)) {
  const S = new Surface(id);
  const P = S.def.sphereType ? V.unit([0.5, 0.4, 0.6]) : S.def.charts[0].toP(id === "cone" ? [1.3, 0.4] : [0.5, 0.4], S.p);
  S.addBump(S.def.sphereType ? V.unit([0.6, 0.3, 0.6]) : S.def.charts[0].toP(id === "cone" ? [1.5, 0.5] : [0.6, 0.5], S.p), 0.2, 0.4);
  const Ks = S.def.charts.map((uc) => pointValues(S, uc, P).gm.K);
  for (const K of Ks) close(id + " K same in charts", K, S.K(P), 2e-4);
}
console.log(fails ? fails + " FAILURES" : "all checks passed");
process.exit(fails ? 1 : 0);

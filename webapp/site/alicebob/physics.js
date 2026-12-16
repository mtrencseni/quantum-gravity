// Thought experiment of Section 4.6, with one sharp threshold for both properties of the field.
// q is the size of Alice's superposition relative to the threshold.
export function outcome({ q, fluct, grav }) {
  const bobCan = fluct ? q > 1 : true;      // without fluctuations of the metric Bob can follow his test mass exactly
  const emits = grav ? q > 1 : false;       // without gravitons the recombination leaves no record
  const release = !(bobCan || emits);       // interference if Bob releases his test mass
  const nothing = !emits;                   // interference if Bob does nothing
  return { bobCan, emits, release, nothing, signal: release !== nothing };
}

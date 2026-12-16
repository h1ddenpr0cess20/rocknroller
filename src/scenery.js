import { bill } from 'madness-engine/textures/venue';
import { createExit as exit, createVenueMeshes as venueMeshes } from 'madness-engine/venue/scenery';

/**
 * The floors, laid square. The engine turns and flips every floor tile its
 * own way so the floor doesn't repeat, but its floors are painted to carry
 * on from one tile to the next (the boards, the rows of setts and clay
 * tiles, and the noise under snow, dirt and concrete all wrap at the
 * tile's edge), and turned, every tile shows a seam where it meets the
 * next: boards crosswise, setts cut in half, drifts that stop dead. Laid
 * square, a floor is all one piece.
 *
 * Every floor tile in `parts` laid square: u along x and v back along z,
 * each tile's texture meeting the next.
 */
export function laySquare(parts) {
  const { position: p, uv } = parts;
  for (let t = 0; t < p.length; t += 9) {
    // The tile a triangle is on, from its middle (a triangle never crosses a tile).
    const tx = Math.floor((p[t] + p[t + 3] + p[t + 6]) / 3);
    const tz = Math.floor((p[t + 2] + p[t + 5] + p[t + 8]) / 3);
    for (let k = 0; k < 3; k++) {
      const i = t + k * 3, j = (t / 3 + k) * 2;
      uv[j] = p[i] - tx;
      uv[j + 1] = 1 - (p[i + 2] - tz);
    }
  }
  return parts;
}

/** The meshes of a stop, the engine's, with every floor laid square. */
export function createVenueMeshes(GFX, built, venue) {
  for (const parts of Object.values(built.floors)) laySquare(parts);
  for (const key of ['sticky', 'ice']) if (built[key]) laySquare(built[key]);
  return venueMeshes(GFX, built, venue);
}

// The rock clubs' posters: the bands every venue has had on its walls, two words of each to fit; staff only on the shutters.
bill({
  bands: ['THE DEAD BATTERIES', 'GRAVEL PIT', 'VELVET HAMMER', 'WET CONCRETE', 'THE FEEDBACKS', 'SKULL SOCKS', 'CRASH TEST', 'LOUD NEIGHBORS', 'DEAD AIR', 'MOSH POTATO', 'SIXTH STRING', 'THE RIFFRAFF'].map((b) => b.split(' ').slice(0, 2).join(' ')),
  headline: null,
  colors: ['#e63a6a', '#2ac6e8', '#f5c518'],
  billColors: ['#8a4be8', '#3ae88a', '#ff7a1a'],
  billInk: '#101014',
  badge: 'LIVE',
  shutter: ['STAFF', 'ONLY'],
});

/** The way out of a venue: the engine's frame with a lit sign, with this game's words on it. */
export const createExit = (GFX, venue, options = {}) => exit(GFX, venue, { signs: { exit: 'GIG', last: 'OUT' }, ...options });

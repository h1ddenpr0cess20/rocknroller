import arena from 'madness-classics/moods/arena';
import club from 'madness-classics/moods/club';
import dive from 'madness-classics/moods/dive';
import dock from 'madness-classics/moods/dock';
import festival from 'madness-classics/moods/festival';
import garage from 'madness-classics/moods/garage';
import opera from 'madness-classics/moods/opera';
import rehearsal from 'madness-classics/moods/rehearsal';
import stadium from 'madness-classics/moods/stadium';
import studio from 'madness-classics/moods/studio';

/**
 * Each venue's mood, in the order of the tour (`venues/index.js`): its
 * light, its sky and reflections, the film it is shot on, its weather and
 * its band. The moods are the engine's, made from the venues' looks.
 */
export const MOODS = [garage, rehearsal, dive, club, dock, studio, opera, festival, arena, stadium];

import '@fontsource/anton/400.css';
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';

import { createAudio } from './audio.js';
import { createGame } from './game.js';
import { createHud } from './hud.js';
import { PAD } from 'madness-engine/gamepad';
import { createInput } from 'madness-engine/input';
import { isBaked, preload, ready, SCULPTED, startupJobs } from './models/library.js';
import { createLoading } from 'madness-classics/venue/loading';
import { createStage } from './stage.js';
import { createStorage } from './storage.js';

// The foes and the props are sculpted in code: start baking them before anything else, and
// hold the page on the loading screen until they are in.
const loading = createLoading(document.body, 'Loading', { isBaked, ready, SCULPTED });
preload();
loading.bake(startupJobs());

const view = document.getElementById('view');
const audio = createAudio();
const storage = createStorage();
const wake = () => audio.wake();
addEventListener('pointerdown', wake);
addEventListener('keydown', wake);

let game = null;
let input = null;
const hud = createHud(document.body, {
  onStart: (index) => { audio.wake(); game?.startVenue(index); },
  onResume: () => game?.resume(),
  onRestart: () => { audio.wake(); game?.again(); },
  onNext: () => game?.next(),
  onSetting: (name, value) => {
    const saved = storage.setting(name, value);
    audio.setVolume(name, value);
    hud.saved = saved;
  },
  onRevHeld: (on) => input?.setRev(on),
});
hud.muted(audio.muted);
hud.muteButton.addEventListener('mute', () => hud.muted(audio.toggleMute()));
hud.pauseButton.addEventListener('pausebutton', () => game?.pause(!game.paused));

input = createInput(view, {
  // Rev: Space or Shift, the pad's A, X and triggers, and the REV button on a touch screen (`setRev`).
  boost: { pad: [0, 2, 7, 6] },
  // The pad's own presses: Start pauses, the right stick pressed puts the view back, and in the
  // menus the stick or d-pad moves between the buttons, A presses one and B goes back (`hud.navigate`).
  padPresses: (b, sx, sy, pad) => {
    const [x, y] = pad.left;
    return {
      pause: b(PAD.start), home: b(PAD.rs),
      menuOk: b(PAD.south), menuBack: b(PAD.east),
      menuUp: b(PAD.up) || y > 0.6, menuDown: b(PAD.down) || y < -0.6,
      menuLeft: b(PAD.left) || x < -0.6, menuRight: b(PAD.right) || x > 0.6,
    };
  },
  anchor: () => game?.rockOnScreen(view.getBoundingClientRect()),
});

try {
  const stage = await createStage(view);
  game = createGame({ stage, hud, input, audio, storage, loading });
  globalThis.rocknroller = game;
  game.debug.audio = audio;
  // For the tests and the console: run the game `seconds` ahead without drawing it (software rendering is slow).
  game.debug.advance = (seconds, step = 1 / 60) => {
    for (let t = 0; t < seconds; t += step) game.update(step, input.take());
    stage.look();
  };
  audio.setVolume('music', storage.load().settings.music);
  audio.setVolume('sfx', storage.load().settings.sfx);

  stage.run((dt) => game.update(dt, input.take()));
} catch (err) {
  const box = document.getElementById('error');
  box.hidden = false;
  box.textContent = 'The game could not start: this browser offers neither WebGPU nor WebGL 2.\n\n'
    + String(err && err.message ? err.message : err);
  console.error(err);
}

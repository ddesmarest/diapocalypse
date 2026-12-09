// Scene changes, staged as a sketch being redrawn:
//   1. the camera steps back to the "room" shot
//   2. the old scene's strokes retract (and the slide fades out)
//   3. cut to the new scene, still on its "room" shot, on blank paper
//   4. the new scene draws itself stroke by stroke
//   5. short hold, the slide fades back in, the camera returns to the screen
// A new request made meanwhile is picked up when the current one ends.

const ERASE = 0.8;
const DRAW = 2.4;
const HOLD = 0.6;

// getScene(name) → scene object (built on demand). With autoReturn: false (scene
// viewer), the camera stays where it is at the end instead of flying to the screen.
export function createTransitions({ rig, screen, getScene, autoReturn = true, onSceneChange = () => {} }) {
  let current = null;   // active scene object
  let wanted = null;    // scene name requested
  let phase = 'idle';
  let t0 = 0;
  let returnToScreen = true;

  function show(scene) {
    if (current) current.root.visible = false;
    scene.root.visible = true;
    screen.setScreen(scene.screen);
    current = scene;
    onSceneChange(scene);
  }

  return {
    get current() { return current; },
    get busy() { return phase !== 'idle'; },

    // Show a scene immediately (initial load).
    set(name) {
      wanted = name;
      phase = 'idle';
      show(getScene(name));
      current.setDraw(1);
      screen.setOpacity(1);
      rig.setScene(current);
    },

    request(name) {
      wanted = name;
      if (phase === 'idle' && name !== current.name) {
        phase = 'out';
        returnToScreen = autoReturn;
        if (rig.shot !== 'room') rig.go('room', performance.now() / 1000);
      }
    },

    // Replay the drawing of the current scene (scene viewer).
    redraw() {
      if (phase !== 'idle') return;
      returnToScreen = false;
      current.setDraw(0);
      phase = 'draw';
      t0 = performance.now() / 1000;
    },

    // The user grabbed the scene: do not fly back to the screen at the end.
    hold() { if (phase !== 'idle') returnToScreen = false; },

    update(now) {
      switch (phase) {
        case 'out':
          if (!rig.moving) { phase = 'erase'; t0 = now; }
          break;
        case 'erase': {
          const k = Math.min(1, (now - t0) / ERASE);
          current.setDraw(1 - k);
          screen.setOpacity(1 - k);
          if (k >= 1) {
            show(getScene(wanted));
            current.setDraw(0);
            rig.setScene(current); // cut to the same shot (room) in the new scene
            phase = 'draw';
            t0 = now;
          }
          break;
        }
        case 'draw': {
          const k = Math.min(1, (now - t0) / DRAW);
          current.setDraw(k);
          if (k >= 1) { phase = 'hold'; t0 = now; if (wanted === current.name) screen.setOpacity(1); }
          break;
        }
        case 'hold':
          if (now - t0 >= HOLD) {
            if (wanted !== current.name) { phase = 'erase'; t0 = now; break; }
            phase = 'idle';
            screen.setOpacity(1);
            if (returnToScreen) rig.go('screen', now);
          }
          break;
        default:
      }
    },
  };
}

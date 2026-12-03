// Tiny synthesized sounds: no audio files, just a WebAudio oscillator and short envelopes.
// The context is created lazily on the first user gesture, as browsers require.

let context = null;
let master = null;

function ensureContext() {
  if (context !== null) return true;
  const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
  if (AudioCtor === undefined) return false;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.16;
  master.connect(context.destination);
  return true;
}

function tone(freqFrom, freqTo, seconds, type, delay = 0) {
  if (!ensureContext()) return;
  const t0 = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(0.9, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

/** Play the sound for a state action's event name. */
export function playEvent(event) {
  switch (event) {
    case 'click':
      tone(660, 660, 0.05, 'square');
      break;
    case 'type':
      tone(520, 700, 0.05, 'square');
      break;
    case 'step':
      tone(523, 523, 0.07, 'triangle');
      tone(784, 784, 0.09, 'triangle', 0.07);
      break;
    case 'swap':
      tone(392, 784, 0.14, 'triangle');
      break;
    case 'hint':
      tone(880, 1174, 0.1, 'sine');
      break;
    case 'crack':
      tone(160, 60, 0.22, 'sawtooth');
      break;
    case 'error':
      tone(220, 180, 0.09, 'square');
      break;
    case 'win':
      tone(523, 523, 0.09, 'triangle');
      tone(659, 659, 0.09, 'triangle', 0.09);
      tone(784, 784, 0.09, 'triangle', 0.18);
      tone(1046, 1046, 0.16, 'triangle', 0.27);
      break;
    case 'lose':
      tone(392, 392, 0.12, 'sawtooth');
      tone(330, 330, 0.12, 'sawtooth', 0.12);
      tone(262, 196, 0.24, 'sawtooth', 0.24);
      break;
    case 'start':
      tone(440, 880, 0.12, 'triangle');
      break;
    default:
      break;
  }
}

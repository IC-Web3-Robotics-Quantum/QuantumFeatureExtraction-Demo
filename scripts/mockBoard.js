// Local testing aid: emulates the ESP32 control board's WebSocket server so the
// demo can be exercised end to end before the hardware is ready.
//
//   npm run mock-board      then, in the demo's Lab, connect to ws://localhost:8787
//
// Every few seconds it sends the next curated scenario as knob values (0..1).
// Keys while it runs:
//   r   press the "Run experiment" button      ({ action: 'run' })
//   n   rear Next button                        ({ action: 'next' })
//   b   rear Back button                        ({ action: 'back' })
//   c   flip the switch to classical            ({ mode: 'classical' })
//   q   flip the switch to quantum              ({ mode: 'quantum' })
//   p   pause or resume the automatic knob sequence
//   x   quit
// Messages from the demo are printed as the alert light would show them.

import readline from 'node:readline';
import { WebSocketServer } from 'ws';
import { STAGED_SCENARIOS } from '../src/data/stagedScenarios.js';
import { PHYSICAL_RANGES } from '../src/data/calibration.js';

const PORT = 8787;
const SEND_INTERVAL_MS = 4000;
const KEYS = ['hoistLoad', 'crowdVib', 'driveTemp', 'cableTension'];

// Physical scenario readings -> normalized knob positions, as the real board sends.
const toKnobs = (reading) =>
  KEYS.map((key) => {
    const { min, max } = PHYSICAL_RANGES[key];
    return Number(((reading[key] - min) / (max - min)).toFixed(4));
  });

const sequence = STAGED_SCENARIOS.map((scenario) => ({ label: scenario.label, knobs: toKnobs(scenario.reading) }));

const wss = new WebSocketServer({ port: PORT });
const clients = new Set();
let paused = false;
let step = 0;

const broadcast = (payload, note) => {
  for (const socket of clients) {
    if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(payload));
  }
  console.log(`-> ${note ?? JSON.stringify(payload)}`);
};

wss.on('connection', (socket) => {
  clients.add(socket);
  console.log('Demo connected.');
  socket.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      const light = msg.alert ? 'RED (alert)' : 'GREEN (clear)';
      console.log(`<- alert light: ${light} · mode ${msg.activeMode} · classical ${msg.classicalAlert} · quantum ${msg.quantumAlert}`);
    } catch {
      console.log('<- (unparseable message)', data.toString());
    }
  });
  socket.on('close', () => {
    clients.delete(socket);
    console.log('Demo disconnected.');
  });
});

setInterval(() => {
  if (paused || clients.size === 0) return;
  const { label, knobs } = sequence[step % sequence.length];
  step += 1;
  broadcast({ knobs }, `knobs [${knobs.join(', ')}]  (${label})`);
}, SEND_INTERVAL_MS);

readline.emitKeypressEvents(process.stdin);
if (process.stdin.isTTY) process.stdin.setRawMode(true);
process.stdin.on('keypress', (_, key = {}) => {
  if (key.name === 'x' || (key.ctrl && key.name === 'c')) process.exit(0);
  if (key.name === 'r') broadcast({ action: 'run' }, 'RUN EXPERIMENT button');
  if (key.name === 'n') broadcast({ action: 'next' }, 'rear NEXT button');
  if (key.name === 'b') broadcast({ action: 'back' }, 'rear BACK button');
  if (key.name === 'c') broadcast({ mode: 'classical' }, 'switch -> classical');
  if (key.name === 'q') broadcast({ mode: 'quantum' }, 'switch -> quantum');
  if (key.name === 'p') {
    paused = !paused;
    console.log(paused ? 'Knob sequence paused.' : 'Knob sequence resumed.');
  }
});

console.log(`Mock control board listening at ws://localhost:${PORT}`);
console.log('Keys: r = Run · n / b = Next / Back · c / q = switch · p = pause knobs · x = quit');

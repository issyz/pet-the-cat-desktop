// node --experimental-strip-types --test tests/reaction.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { Reaction } from "../src/reaction.ts";

const head = { u: 0.15, v: 0.26, vx: 0.35, vy: 0 };
const back = { ...head, u: 0.72, v: 0.5 };

function simulate(cat, seconds, touch = null, pull = 0, fps = 60) {
  const calls = [];
  for (let i = 0; i < seconds * fps; i++) {
    const call = cat.step(1 / fps, touch, pull);
    if (call) calls.push(call);
  }
  return calls;
}

test("head rubs turn toward the hand; continued rubbing doesn't repeat the greeting", () => {
  const cat = new Reaction();
  assert.deepEqual(simulate(cat, 6, head), ["mew"]);
  assert.ok(cat.nuzzle > 0.8 && cat.turn < 0 && cat.arch === 0);
  simulate(cat, 10);
  assert.ok(cat.comfort < 0.02 && cat.nuzzle < 0.01);
  assert.deepEqual(simulate(cat, 1, head), ["mew"]);
});

test("stroking the back then pulling the tail interrupts purring at different frame rates", () => {
  for (const fps of [30, 60, 120]) {
    const cat = new Reaction();
    assert.equal(simulate(cat, 1.8, back, 0, fps).length, 1);
    assert.ok(cat.arch > 0.9 && cat.comfort > 0.8 && cat.nuzzle === 0);
    assert.deepEqual(simulate(cat, 4, null, 1, fps), ["protest"]);
    assert.ok(cat.alert > 0.9 && cat.comfort < 0.01);
  }
});

test("resting and rubbing against the fur are distinct from a fast swipe", () => {
  const rest = new Reaction(), reverse = new Reaction(), gentle = new Reaction();
  assert.deepEqual(simulate(rest, 3, { ...back, vx: 0 }), []);
  simulate(reverse, 3, { ...back, vx: -0.35 });
  simulate(gentle, 3, back);
  assert.ok(rest.comfort < reverse.comfort && reverse.comfort < gentle.comfort);
  const fast = new Reaction();
  assert.deepEqual(simulate(fast, 0.2, { ...back, vx: 4 }), ["protest"]);
  assert.equal(fast.comfort, 0);
});

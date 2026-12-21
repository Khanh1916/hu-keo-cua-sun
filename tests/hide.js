// Deterministic puzzle and clock checks. Run directly with node tests/hide.js.
"use strict";
const assert = require("node:assert/strict");
const vm = require("node:vm");
const source = require("node:fs").readFileSync(require.resolve("../js/game_hide.js"), "utf8");

function harness(random) {
  let frame;
  const events = {}, results = [];
  const ctx = new Proxy({ createRadialGradient: () => ({ addColorStop() {} }) }, {
    get: (obj, key) => obj[key] || (() => {})
  });
  const canvas = {
    getContext: () => ctx,
    addEventListener: (key, fn) => { events[key] = fn; },
    setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 480, height: 560 })
  };
  const world = {
    window: { addEventListener: canvas.addEventListener },
    document: { createElement: () => canvas },
    Math: Object.assign(Object.create(Math), { random }),
    requestAnimationFrame(fn) { frame = fn; return 1; },
    cancelAnimationFrame() { frame = null; },
    PixelSprites: { drawBong() {} },
    AudioManager: { playClick() {}, playCombo() {}, playMeow() {} }
  };
  // Keep the answer key private in the shipped game.
  vm.runInNewContext(source.replace("init, start, stop, suspend, getHud,",
    "init, start, stop, suspend, getHud, makeHunt, current: () => ({ spot, hunt, trail, area, exposed, bonus, spots }),"), world);
  const game = world.window.HideGame;
  game.init(canvas, { onHudUpdate() {}, onGameOver: (result) => results.push(result) });
  const pointer = (x, y) => ({ isPrimary: true, button: 0, pointerId: 1, clientX: x * 2 + 10, clientY: y * 2 + 20 });
  function tap(x, y) {
    events.pointerdown(pointer(x, y));
    events.pointerup(pointer(x, y));
  }
  return { game, results, tap, events, pointer, tick: (ms) => frame(ms) };
}

let seed = 42;
const puzzles = harness(() => (seed = seed * 16807 % 2147483647) / 2147483647).game;
const seen = new Set();
for (const level of [2, 5, 8]) {
  for (let j = 0; j < 500; j++) {
    const { target, star, places, fakes, clue } = puzzles.makeHunt(level, j % 9);
    assert.notEqual(target, j % 9);
    assert.equal(fakes.length, level === 2 ? 1 : level === 5 ? 2 : 3);
    assert.equal(new Set([target, star, ...fakes]).size, 2 + fakes.length);
    assert.ok(places.length >= 2 && places.includes(target));
    const fits = (i) => {
      const x = Math.abs(i % 3 - star % 3), y = Math.abs(Math.floor(i / 3) - Math.floor(star / 3));
      const kind = clue.split(" ").slice(0, 2).join(" ");
      seen.add(kind);
      if (level < 8) assert.notEqual(kind, "Khác hàng");
      return { "Khác hàng": x > 0 && y > 0, "Cùng hàng": y === 0, "Cùng cột": x === 0, "Kề cạnh": x + y === 1, "Chéo 1": x === 1 && y === 1 }[kind];
    };
    assert.ok(places.every(fits) && !fakes.some(fits), clue);
  }
}
assert.equal(seen.size, 5);

for (const hz of [60, 120]) {
  const { game, results, tap, tick, events, pointer } = harness(() => 0);
  game.start();
  tick(0);
  events.pointerdown(pointer(36, 66));
  events.pointermove(pointer(180, 66));
  events.pointerup(pointer(36, 66));
  assert.equal(game.getHud().score, 0, "dragging back must not count as a tap");
  for (let i = 0; i < 5; i++) {
    const point = i % 2 ? [120, 84] : [36, 66];
    tap(...point);
    tap(...point);
    assert.equal(game.getHud().score, [10, 20, 30, 50, 60][i]);
    tick((i + 1) * 800);
  }
  game.suspend();
  tap(120, 84);
  assert.equal(game.getHud().score, 60);
  game.resume();
  tick(30000);
  for (let i = 1; i <= 5 * hz; i++) tick(30000 + i * 1000 / hz);
  const { spot, hunt, trail } = game.current();
  assert.ok(trail && spot !== hunt.target && hunt.places.includes(spot));
  tap(36, 208);
  assert.equal(game.getHud().livesText, "49s");
  tick(83999);
  assert.equal(results.length, 0);
  tick(84000);
  assert.equal(results.length, 1);
  assert.equal(results[0].score, 60);
  assert.equal(results[0].candies, 2);
  assert.ok(!game.isRunning());
  game.start();
  assert.equal(game.getHud().score, 0);
  assert.equal(game.getHud().livesText, "60s");
}

// A dash between pointerdown and pointerup must not turn a good tap into a miss.
{
  const { game, tick, tap, events, pointer } = harness(() => 0);
  game.start();
  tick(0);
  for (let i = 0; i < 5; i++) {
    tap(...(i % 2 ? [120, 84] : [36, 66]));
    tick((i + 1) * 800);
  }
  tick(8950);
  events.pointerdown(pointer(120, 84));
  tick(9050);
  events.pointerup(pointer(120, 84));
  assert.equal(game.getHud().score, 70);
  assert.equal(game.getHud().livesText, "51s");
}

// Visit all four rooms, use a landmark, return to the bedroom and earn the secret streak.
{
  const { game, tick, tap, results } = harness(() => (seed = seed * 16807 % 2147483647) / 2147483647);
  game.start();
  tick(0);
  for (let found = 0; found < 17; found++) {
    const { area, spot, spots, hunt, bonus, exposed } = game.current();
    assert.equal(area, Math.floor(found / 4) % 4);
    assert.equal(exposed, false);
    if (found >= 2 && !bonus) {
      const before = game.getHud();
      tap(...spots[hunt.star]);
      assert.equal(game.current().exposed, true);
      assert.equal(game.getHud().livesText, before.livesText);
      assert.equal(game.getHud().score, before.score);
    }
    tap(...spots[spot]);
    tick((found + 1) * 800);
  }
  tick(60000);
  assert.equal(results.length, 1);
  assert.equal(results[0].bestStreak, 17);
  assert.equal(results[0].score, 220);
}

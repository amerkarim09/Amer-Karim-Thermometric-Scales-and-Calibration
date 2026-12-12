import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const T = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('water freezes at 0 C, 273.15 K and 32 F', () => {
  near(T.convert(0, 'C', 'K').value, 273.15);
  near(T.convert(0, 'C', 'F').value, 32);
  near(T.convert(273.15, 'K', 'C').value, 0);
  near(T.convert(32, 'F', 'C').value, 0);
});

test('water boils at 100 C, 373.15 K and 212 F', () => {
  near(T.convert(100, 'C', 'K').value, 373.15);
  near(T.convert(100, 'C', 'F').value, 212);
  near(T.convert(212, 'F', 'K').value, 373.15);
});

test('the three scales are reported together', () => {
  const r = T.convert(25, 'C', 'F');
  near(r.kelvin, 298.15);
  near(r.value, 77);
  near(r.celsius, 25);
  near(r.fahrenheit, 77);
});

test('below absolute zero is refused on every scale', () => {
  assert.throws(() => T.convert(-274, 'C', 'K'), /تحت الصفر المطلق/);
  assert.throws(() => T.convert(-1, 'K', 'C'), /تحت الصفر المطلق/);
  assert.throws(() => T.convert(-460, 'F', 'C'), /تحت الصفر المطلق/);
  near(T.convert(-273.15, 'C', 'K').value, 0);
});

test('an unknown scale is refused', () => {
  assert.throws(() => T.convert(0, 'R', 'C'), /المقياس لازم يكون/);
  assert.throws(() => T.convert(0, 'C', 'X'), /المقياس لازم يكون/);
});

test('two fixed points calibrate a resistance thermometer', () => {
  const r = T.calibrate(0, 20, 100, 30, 25);
  near(r.temperature, 50);
  near(r.sensitivity, 10);
  near(r.kelvin, 323.15);
  near(r.propertyAtZero, 20);
});

test('the property at absolute zero follows the same straight line', () => {
  const r = T.calibrate(0, 20, 100, 30, 25);
  near(r.propertyAtAbsoluteZero, 20 - 27.315);
});

test('a thermometer reading in millivolts calibrates the same way', () => {
  const r = T.calibrate(0, 0, 100, 4.28, 2.14);
  near(r.temperature, 50);
  near(r.sensitivity, 100 / 4.28);
});

test('an extrapolated temperature below absolute zero is refused', () => {
  assert.throws(() => T.calibrate(0, 20, 100, 30, -2000), /تحت الصفر المطلق/);
});

test('calibration refuses equal readings and equal temperatures', () => {
  assert.throws(() => T.calibrate(0, 20, 100, 20, 25), /القراءتين لازم يكونوا مختلفين/);
  assert.throws(() => T.calibrate(0, 20, 0, 30, 25), /الدرجتين لازم يكونوا مختلفين/);
  assert.throws(() => T.calibrate(0, 20, 100, 30, 'x'), /قيمة غير صالحة/);
});

test('the uncertainty in the reading becomes the uncertainty in the temperature', () => {
  const r = T.uncertainty(0, 20, 100, 30, 0.2);
  near(r.uncertainty, 2);
  near(r.sensitivity, 10);
  assert.throws(() => T.uncertainty(0, 20, 100, 30, -0.1), /لازم يكون موجب أو صفر/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Thermo.convert, 'function');
  near(sandbox.Thermo.convert(0, 'C', 'K').value, 273.15);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not convert anything itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Thermo\.convert/);
  assert.match(page, /Thermo\.calibrate/);
  assert.match(page, /Thermo\.uncertainty/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /273\.15/);
});

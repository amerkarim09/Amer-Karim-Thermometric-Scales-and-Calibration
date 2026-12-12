(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Thermo = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ABS_ZERO_C = -273.15;

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function toKelvin(value, scale) {
    num(value, 'القراءة');
    if (scale === 'C') return value - ABS_ZERO_C;
    if (scale === 'K') return value;
    if (scale === 'F') return (value - 32) * 5 / 9 - ABS_ZERO_C;
    throw new Error('المقياس لازم يكون C أو K أو F');
  }

  function fromKelvin(k, scale) {
    if (scale === 'C') return k + ABS_ZERO_C;
    if (scale === 'K') return k;
    if (scale === 'F') return (k + ABS_ZERO_C) * 9 / 5 + 32;
    throw new Error('المقياس لازم يكون C أو K أو F');
  }

  function convert(value, from, to) {
    var k = toKelvin(value, from);
    if (k < 0) throw new Error('القراءة تحت الصفر المطلق، ومفيش درجة حرارة كده');
    var out = fromKelvin(k, to);
    return { kelvin: k, value: out, celsius: fromKelvin(k, 'C'), fahrenheit: fromKelvin(k, 'F') };
  }

  function calibrate(t1, p1, t2, p2, p) {
    num(t1, 'درجة النقطة الأولى'); num(p1, 'قراءة النقطة الأولى');
    num(t2, 'درجة النقطة الثانية'); num(p2, 'قراءة النقطة الثانية'); num(p, 'القراءة');
    if (p1 === p2) throw new Error('القراءتين لازم يكونوا مختلفين، وإلا مفيش تدريج');
    if (t1 === t2) throw new Error('الدرجتين لازم يكونوا مختلفين، وإلا مفيش تدريج');
    var sensitivity = (t2 - t1) / (p2 - p1);
    var temperature = t1 + (p - p1) * sensitivity;
    if (temperature < ABS_ZERO_C) throw new Error('الناتج تحت الصفر المطلق، راجع القراءات');
    return {
      temperature: temperature,
      sensitivity: sensitivity,
      celsius: temperature,
      kelvin: temperature - ABS_ZERO_C,
      propertyAtZero: p1 + (0 - t1) / sensitivity,
      propertyAtAbsoluteZero: p1 + (ABS_ZERO_C - t1) / sensitivity
    };
  }

  function uncertainty(t1, p1, t2, p2, dp) {
    num(dp, 'عدم اليقين في القراءة');
    if (dp < 0) throw new Error('عدم اليقين لازم يكون موجب أو صفر');
    var cal = calibrate(t1, p1, t2, p2, p1);
    var dt = Math.abs(cal.sensitivity) * dp;
    return { uncertainty: dt, sensitivity: Math.abs(cal.sensitivity), reading: dp };
  }

  return { convert: convert, calibrate: calibrate, uncertainty: uncertainty, ABS_ZERO_C: ABS_ZERO_C };
}));

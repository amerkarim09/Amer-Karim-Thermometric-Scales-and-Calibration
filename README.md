# Amer Karim · Thermometric Scales and Calibration

Celsius, kelvin and Fahrenheit side by side, a thermometer calibrated from two fixed points, and the uncertainty in the reading turned into an uncertainty in the temperature. In Arabic.

**Live:** https://amerkarim09.github.io/Amer-Karim-Thermometric-Scales-and-Calibration/

## What it does

1. **The three scales.** Any reading on any of the three comes back as all three, with anything below absolute zero refused on every scale. 25 °C is 298.15 K and 77 °F.
2. **Calibration from two fixed points.** `t = t₁ + (p - p₁)(t₂ - t₁)/(p₂ - p₁)` for any thermometric property: a resistance of 20 Ω at 0 °C and 30 Ω at 100 °C reads 25 Ω as 50 °C with a sensitivity of 10 °C per ohm. The property at 0 °C and the property at absolute zero are extrapolated on the same line, which is the question exam papers ask next.
3. **The uncertainty.** `Δt = |dt/dp| × Δp`, with the range the temperature could lie in printed beside it.

Refused in Arabic: a reading below absolute zero on any scale, an unknown scale name, two equal readings or two equal fixed-point temperatures, a negative uncertainty, and an extrapolation that lands below absolute zero.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Thermo.convert(0, 'C', 'K').value          // 273.15
Thermo.calibrate(0, 20, 100, 30, 25).temperature   // 50
Thermo.uncertainty(0, 20, 100, 30, 0.2).uncertainty // 2
```

## Tests

```bash
npm test
```

The 14 tests cover the freezing and boiling points on all three scales, the three scales reported together, absolute zero refused on each scale and accepted exactly at -273.15, an unknown scale, the resistance calibration with its sensitivity and the property at zero, the property at absolute zero, a millivolt thermometer calibrated the same way, an extrapolation below absolute zero refused, equal readings and equal temperatures refused, the uncertainty propagation, the library in a bare `vm` context, no duplicate id, and the page loading that same library without carrying 273.15 itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim

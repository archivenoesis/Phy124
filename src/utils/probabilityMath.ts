// Mathematical utilities for Riley & Hobson Chapter 16 probability calculations

export function logFactorial(n: number): number {
  if (n <= 1) return 0;
  let sum = 0;
  for (let i = 2; i <= n; i++) {
    sum += Math.log(i);
  }
  return sum;
}

export function factorial(n: number): number {
  if (n < 0) return NaN;
  if (n <= 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  if (r === 0 || r === n) return 1;
  return Math.round(Math.exp(logFactorial(n) - logFactorial(r) - logFactorial(n - r)));
}

export function nPr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  return Math.round(Math.exp(logFactorial(n) - logFactorial(n - r)));
}

// Lanczos approximation for Gamma(z)
export function gammaFn(z: number): number {
  if (z < 0.5) {
    return Math.PI / (Math.sin(Math.PI * z) * gammaFn(1 - z));
  }
  const p = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  const g = 7;
  const x = z - 1;
  let a = 0.99999999999980993;
  for (let i = 0; i < p.length; i++) {
    a += p[i] / (x + i + 1);
  }
  const t = x + g + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
}

// Error function erf(x) (Abramowitz & Stegun 7.1.26)
export function erf(x: number): number {
  const sign = x >= 0 ? 1 : -1;
  const ax = Math.abs(x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const t = 1 / (1 + p * ax);
  const y = 1 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-ax * ax);
  return sign * y;
}

// Standard Normal PDF φ(z)
export function normalPdf(x: number, mu = 0, sigma = 1): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

// Standard Normal CDF Φ(z)
export function normalCdf(x: number, mu = 0, sigma = 1): number {
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

// Binomial PMF
export function binomialPmf(x: number, n: number, p: number): number {
  if (x < 0 || x > n) return 0;
  if (p === 0) return x === 0 ? 1 : 0;
  if (p === 1) return x === n ? 1 : 0;
  const logP =
    logFactorial(n) -
    logFactorial(x) -
    logFactorial(n - x) +
    x * Math.log(p) +
    (n - x) * Math.log(1 - p);
  return Math.exp(logP);
}

// Poisson PMF
export function poissonPmf(x: number, lambda: number): number {
  if (x < 0) return 0;
  if (lambda === 0) return x === 0 ? 1 : 0;
  return Math.exp(-lambda + x * Math.log(lambda) - logFactorial(x));
}

// Geometric PMF (trials to 1st success, x >= 1)
export function geometricPmf(x: number, p: number): number {
  if (x < 1) return 0;
  return Math.pow(1 - p, x - 1) * p;
}

// Negative Binomial PMF (failures x before rth success, x >= 0)
export function negBinomialPmf(x: number, r: number, p: number): number {
  if (x < 0) return 0;
  const logP =
    logFactorial(r + x - 1) -
    logFactorial(x) -
    logFactorial(r - 1) +
    r * Math.log(p) +
    x * Math.log(1 - p);
  return Math.exp(logP);
}

// Gamma PDF γ(λ, r)
export function gammaPdf(x: number, lambda: number, r: number): number {
  if (x <= 0) return r === 1 ? lambda : 0;
  return (lambda / gammaFn(r)) * Math.pow(lambda * x, r - 1) * Math.exp(-lambda * x);
}

// Chi-squared PDF χ²_n
export function chiSquaredPdf(x: number, n: number): number {
  if (x <= 0) return n === 2 ? 0.5 : 0;
  return gammaPdf(x, 0.5, n / 2);
}

// Breit-Wigner / Cauchy PDF
export function breitWignerPdf(x: number, x0: number, gamma: number): number {
  const halfG = gamma / 2;
  return (gamma / (2 * Math.PI)) / ((x - x0) * (x - x0) + halfG * halfG);
}

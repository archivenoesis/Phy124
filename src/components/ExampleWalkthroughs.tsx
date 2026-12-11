import React, { useEffect, useId, useState } from 'react';
import { ChevronRight, Play } from 'lucide-react';
import { nCr } from '../utils/probabilityMath';
import { MathDisplay } from './MathDisplay';

// 1. Set Algebra & De Morgan Venn Walkthrough (ex-16-1-algebra-proof)
export const SetAlgebraWalkthrough: React.FC<{ variant: number }> = ({ variant }) => {
  const [step, setStep] = useState(0);
  const uid = useId().replace(/:/g, '');
  const clipA = `alg-clip-A-${uid}`;
  const clipB = `alg-clip-B-${uid}`;

  useEffect(() => {
    setStep(0);
  }, [variant]);

  // 4 atomic Venn regions of (A, B): 0: A\B, 1: A∩B, 2: B\A, 3: outside A∪B
  const stages =
    variant === 1
      ? [
          {
            label: 'A − B (in A, outside B)',
            tex: 'A - B = A \\cap \\bar{B}',
            desc: 'Take the left crescent of A that does not overlap B.',
            active: [true, false, false, false],
          },
          {
            label: 'A ∩ B (inside both A and B)',
            tex: 'A \\cap B',
            desc: 'Now look at the central overlap lens belonging to both A and B.',
            active: [false, true, false, false],
          },
          {
            label: 'Union = Whole set A',
            tex: '(A - B) \\cup (A \\cap B) = A \\cap (\\bar{B} \\cup B) = A',
            desc: 'Combining both disjoint pieces covers every element inside A and nothing outside!',
            active: [true, true, false, false],
          },
        ]
      : variant === 2
        ? [
            {
              label: 'Ā ∪ B',
              tex: '\\bar{A} \\cup B',
              desc: 'Everything outside A OR inside B (so every region except A \\ B).',
              active: [false, true, true, true],
            },
            {
              label: 'Complement ‾(Ā ∪ B)',
              tex: '\\overline{(\\bar{A} \\cup B)} = A \\cap \\bar{B}',
              desc: "Flipping shaded vs unshaded by De Morgan's law leaves ONLY A \\ B!",
              active: [true, false, false, false],
            },
            {
              label: 'Union with (A ∩ B)',
              tex: '(A \\cap \\bar{B}) \\cup (A \\cap B) = A',
              desc: 'Adding the center lens A ∩ B back in reconstructs the entire circle A.',
              active: [true, true, false, false],
            },
          ]
        : [
            {
              label: 'Given: ‾(X ∪ A) ∪ ‾(X ∪ Ā) = B',
              tex: '\\overline{(X \\cup A)} \\cup \\overline{(X \\cup \\bar{A})} = B',
              desc: 'Notice X is trapped inside two complements. Taking the complement of both sides frees X!',
              active: [false, false, true, true],
            },
            {
              label: "Complement both sides via De Morgan's law",
              tex: '\\bar{B} = (X \\cup A) \\cap (X \\cup \\bar{A})',
              desc: 'De Morgan flips the outer ∪ to ∩ and cancels both inner overbars.',
              active: [true, true, false, false],
            },
            {
              label: 'Distribute X over (A ∩ Ā) = ∅',
              tex: '\\bar{B} = X \\cup (A \\cap \\bar{A}) = X \\cup \\emptyset = X',
              desc: 'Since A and Ā never overlap, only X remains — giving X = B̄!',
              active: [true, true, false, false],
            },
          ];

  const cur = stages[step] ?? stages[0];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Interactive Venn Shading Walkthrough
        </p>
        <div className="flex flex-wrap gap-1.5">
          {stages.map((st, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              className={`min-h-[32px] rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                step === idx
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
              }`}
            >
              Step {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
        <div className="md:col-span-5">
          <svg
            viewBox="0 0 260 150"
            className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
          >
            {/* S exterior box */}
            <rect
              x="12"
              y="12"
              width="236"
              height="126"
              rx="6"
              className={
                cur.active[3]
                  ? 'fill-sky-500/20 stroke-slate-300 dark:stroke-slate-700'
                  : 'fill-transparent stroke-slate-300 dark:stroke-slate-700'
              }
            />
            <defs>
              <clipPath id={clipA}>
                <circle cx="96" cy="75" r="44" />
              </clipPath>
              <clipPath id={clipB}>
                <circle cx="164" cy="75" r="44" />
              </clipPath>
            </defs>
            {/* A crescent */}
            <circle
              cx="96"
              cy="75"
              r="44"
              className={cur.active[0] ? 'fill-sky-500/40' : 'fill-white dark:fill-[#1B1E24]'}
            />
            {/* B crescent */}
            <circle
              cx="164"
              cy="75"
              r="44"
              className={cur.active[2] ? 'fill-amber-500/35' : 'fill-white dark:fill-[#1B1E24]'}
            />
            {/* A ∩ B lens */}
            <g clipPath={`url(#${clipA})`}>
              <circle
                cx="164"
                cy="75"
                r="44"
                className={cur.active[1] ? 'fill-emerald-500/50' : 'fill-white dark:fill-[#1B1E24]'}
              />
            </g>
            {/* Outlines */}
            <circle cx="96" cy="75" r="44" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.8" />
            <circle cx="164" cy="75" r="44" fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.8" />
            <text x="68" y="79" className="fill-slate-800 font-mono text-xs font-bold dark:fill-slate-100">
              {variant === 3 ? 'X' : 'A'}
            </text>
            <text x="182" y="79" className="fill-slate-800 font-mono text-xs font-bold dark:fill-slate-100">
              {variant === 3 ? 'A' : 'B'}
            </text>
            <text x="20" y="27" className="fill-slate-400 font-mono text-[10px]">S</text>
          </svg>
        </div>

        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3.5 md:col-span-7 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">{cur.label}</p>
          <div className="overflow-x-auto text-slate-900 dark:text-sky-200">
            <MathDisplay latex={cur.tex} displayMode={true} className="text-sm" />
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{cur.desc}</p>
        </div>
      </div>
    </div>
  );
};

// 2. Quantum Particle Statistics (MB / BE / FD) Microstates Explorer (ex-16-3-bridge-aces)
export const QuantumStatesWalkthrough: React.FC<{ nParticles: number; gStates: number }> = ({
  nParticles,
  gStates,
}) => {
  const [stat, setStat] = useState<'MB' | 'BE' | 'FD'>('BE');
  const [sampleIdx, setSampleIdx] = useState(0);

  // Build up to 8 representative box occupancies for BE/FD/MB so students can click through real microstates
  const statesList: number[][] = [];
  if (stat === 'FD') {
    // Choose nParticles distinct states out of gStates (if possible)
    const gen = (start: number, chosen: number[]) => {
      if (statesList.length >= 10) return;
      if (chosen.length === nParticles) {
        const arr = new Array(gStates).fill(0);
        chosen.forEach((c) => (arr[c] = 1));
        statesList.push(arr);
        return;
      }
      for (let i = start; i < gStates; i++) gen(i + 1, [...chosen, i]);
    };
    gen(0, []);
  } else {
    // Distribute nParticles balls into gStates boxes (stars & bars)
    const gen = (boxIdx: number, left: number, cur: number[]) => {
      if (statesList.length >= 10) return;
      if (boxIdx === gStates - 1) {
        statesList.push([...cur, left]);
        return;
      }
      for (let k = left; k >= 0; k--) {
        gen(boxIdx + 1, left - k, [...cur, k]);
      }
    };
    gen(0, nParticles, []);
  }

  const safeIdx = sampleIdx % Math.max(1, statesList.length);
  const currentBoxes = statesList[safeIdx] ?? new Array(gStates).fill(0);

  const wMB = Math.pow(gStates, nParticles);
  const wBE = nCr(nParticles + gStates - 1, nParticles);
  const wFD = nParticles <= gStates ? nCr(gStates, nParticles) : 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Quantum Level Microstate Explorer (n = {nParticles} particles, g = {gStates} states)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'MB', label: `MB (${wMB})` },
              { id: 'BE', label: `BE (${wBE})` },
              { id: 'FD', label: `FD (${wFD})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setStat(item.id);
                setSampleIdx(0);
              }}
              className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                stat === item.id
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
          {currentBoxes.map((count, boxIdx) => (
            <div
              key={boxIdx}
              className="flex min-h-[62px] flex-col items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-[#2F3542] dark:bg-[#14171C]"
            >
              <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                State {boxIdx + 1}
              </span>
              <div className="flex flex-wrap justify-center gap-1 py-1">
                {count === 0 ? (
                  <span className="text-[10px] text-slate-400">empty</span>
                ) : (
                  Array.from({ length: count }).map((_, pIdx) => (
                    <span
                      key={pIdx}
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white ${
                        stat === 'MB'
                          ? 'bg-amber-600'
                          : stat === 'BE'
                            ? 'bg-sky-600'
                            : 'bg-emerald-600'
                      }`}
                    >
                      {stat === 'MB' ? pIdx + 1 : '•'}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            {stat === 'MB' && (
              <span>
                <strong>Maxwell–Boltzmann:</strong> Particles are labeled (distinguishable), any box holds 0…{nParticles}. Each particle has {gStates} choices →{' '}
                <MathDisplay latex={`${gStates}^{${nParticles}} = ${wMB}`} displayMode={false} />.
              </span>
            )}
            {stat === 'BE' && (
              <span>
                <strong>Bose–Einstein:</strong> Particles are identical, unlimited per box. Imagine lining up {nParticles} balls + {gStates - 1} dividers →{' '}
                <MathDisplay latex={`{}^{${nParticles + gStates - 1}}\\mathrm{C}_{${nParticles}} = ${wBE}`} displayMode={false} />.
              </span>
            )}
            {stat === 'FD' && (
              <span>
                <strong>Fermi–Dirac:</strong> Identical fermions, max 1 particle per state (Pauli exclusion). Just choose {nParticles} occupied boxes out of {gStates} →{' '}
                <MathDisplay latex={`{}^{${gStates}}\\mathrm{C}_{${nParticles}} = ${wFD}`} displayMode={false} />.
              </span>
            )}
          </div>
          {statesList.length > 1 && (
            <button
              type="button"
              onClick={() => setSampleIdx((i) => (i + 1) % statesList.length)}
              className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2F3542] dark:bg-[#232730] dark:text-slate-200"
            >
              Next Arrangement
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// 3. Exponential PDF Area-Under-Curve Explorer (ex-16-4-exp-pdf & ex-16-4-indep-xy)
export const ExpAreaWalkthrough: React.FC<{ params: Record<string, number> }> = ({ params }) => {
  const isJoint = params.xLo !== undefined;
  const k = params.k ?? params.a ?? 1;
  const a = params.a !== undefined && params.xLo === undefined ? params.a : params.xLo ?? 1;
  const b = params.b !== undefined && params.xHi === undefined ? params.b : params.xHi ?? 2;
  const [stage, setStage] = useState<'norm' | 'interval'>('interval');

  const maxX = Math.max(4, b + 1.5);
  const pts = Array.from({ length: 65 }, (_, i) => {
    const x = (i / 64) * maxX;
    return { x, y: k * Math.exp(-k * x) };
  });
  const toX = (x: number) => 28 + (x / maxX) * 300;
  const toY = (y: number) => 102 - (y / Math.max(1, k)) * 78;

  const curvePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
    .join(' ');

  const areaPts = stage === 'norm' ? pts : pts.filter((p) => p.x >= a && p.x <= b);
  const areaPath =
    areaPts.length > 1
      ? `${areaPts
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`)
          .join(' ')} L ${toX(areaPts[areaPts.length - 1].x).toFixed(1)} 102 L ${toX(areaPts[0].x).toFixed(1)} 102 Z`
      : '';

  const prob = Math.exp(-k * a) - Math.exp(-k * b);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          {isJoint
            ? `Visualizing Independent Exponential Densities (Factoring Integrals)`
            : `Shaded Area = Integral Probability f(x) = ${k}e^(−${k}x)`}
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setStage('norm')}
            className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium ${
              stage === 'norm'
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
            }`}
          >
            Total Area = 1 (Find A)
          </button>
          <button
            type="button"
            onClick={() => setStage('interval')}
            className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium ${
              stage === 'interval'
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
            }`}
          >
            Interval [{a}, {b}]
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7">
          <svg
            viewBox="0 0 350 120"
            className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
          >
            <line x1="28" y1="102" x2="335" y2="102" className="stroke-slate-300 dark:stroke-slate-700" />
            <line x1="28" y1="16" x2="28" y2="102" className="stroke-slate-300 dark:stroke-slate-700" />
            {areaPath && (
              <path
                d={areaPath}
                className={stage === 'norm' ? 'fill-emerald-500/25' : 'fill-sky-500/35'}
              />
            )}
            <path d={curvePath} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
            {stage === 'interval' && (
              <>
                <line x1={toX(a)} y1="22" x2={toX(a)} y2="102" strokeDasharray="3 3" className="stroke-amber-500" />
                <line x1={toX(b)} y1="22" x2={toX(b)} y2="102" strokeDasharray="3 3" className="stroke-amber-500" />
                <text x={toX(a)} y="114" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                  {a}
                </text>
                <text x={toX(b)} y="114" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                  {b}
                </text>
              </>
            )}
            <text x="36" y="24" className="fill-slate-500 font-mono text-[10px]">
              f(0) = A = {k}
            </text>
          </svg>
        </div>

        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3.5 text-xs md:col-span-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          {stage === 'norm' ? (
            <>
              <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                Why Normalization Sets A = {k}:
              </p>
              <MathDisplay latex={`\\int_{0}^{\\infty} A e^{-${k}x}\\,dx = \\frac{A}{${k}} = 1 \\Rightarrow A = ${k}`} displayMode={true} />
              <p className="text-slate-600 dark:text-slate-300">
                The entire shaded curve from 0 to ∞ must hold 100% (1.000) of the probability mass.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold text-sky-700 dark:text-sky-300">
                Area Between x = {a} and x = {b}:
              </p>
              <MathDisplay
                latex={`\\int_{${a}}^{${b}} ${k === 1 ? '' : k}e^{-${k}x}\\,dx = e^{-${k * a}} - e^{-${k * b}} = ${prob.toFixed(4)}`}
                displayMode={true}
              />
              <p className="text-slate-600 dark:text-slate-300">
                {isJoint
                  ? `Because X and Y are independent, we take the X-area (${prob.toFixed(3)}) and multiply directly by the Y-area!`
                  : `About ${(prob * 100).toFixed(1)}% of outcomes fall inside (${a}, ${b}].`}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// 4. Hydrogen 1s Radial Shell Visualizer (ex-16-5-hydrogen-1s)
export const Radial1sWalkthrough: React.FC<{ Z: number }> = ({ Z }) => {
  const [rNorm, setRNorm] = useState(1 / Z); // in units of a0

  useEffect(() => {
    setRNorm(1 / Z);
  }, [Z]);

  const maxR = 4.2 / Z;
  const f = (r: number) => 4 * Math.pow(Z, 3) * r * r * Math.exp(-2 * Z * r);
  const modeR = 1 / Z;
  const meanR = 1.5 / Z;
  const maxY = f(modeR);

  const pts = Array.from({ length: 70 }, (_, i) => {
    const r = (i / 69) * maxR;
    return { r, y: f(r) };
  });
  const toX = (r: number) => 28 + (r / maxR) * 295;
  const toY = (y: number) => 104 - (y / maxY) * 80;
  const path = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.r).toFixed(1)} ${toY(p.y).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Hydrogen 1s Radial Probability Density <MathDisplay latex="f(r) = 4\pi r^{2} |\psi|^{2}" displayMode={false} />
        </p>
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="r-slider" className="font-mono text-slate-600 dark:text-slate-300">
            Probe r = {rNorm.toFixed(2)} a₀
          </label>
          <input
            id="r-slider"
            type="range"
            min={0.05}
            max={maxR}
            step={0.05}
            value={rNorm}
            onChange={(e) => setRNorm(parseFloat(e.target.value))}
            className="w-28 accent-sky-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7">
          <svg
            viewBox="0 0 345 122"
            className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
          >
            <line x1="28" y1="104" x2="330" y2="104" className="stroke-slate-300 dark:stroke-slate-700" />
            <path d={path} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
            {/* Mode line */}
            <line x1={toX(modeR)} y1="18" x2={toX(modeR)} y2="104" strokeDasharray="3 3" className="stroke-emerald-500" />
            <text x={toX(modeR)} y="14" textAnchor="middle" className="fill-emerald-600 font-mono text-[9px] font-semibold dark:fill-emerald-400">
              Mode {modeR.toFixed(2)}a₀
            </text>
            {/* Mean line */}
            <line x1={toX(meanR)} y1="28" x2={toX(meanR)} y2="104" strokeDasharray="3 3" className="stroke-amber-500" />
            <text x={toX(meanR) + 18} y="32" className="fill-amber-600 font-mono text-[9px] font-semibold dark:fill-amber-400">
              Mean ⟨r⟩ {meanR.toFixed(2)}a₀
            </text>
            {/* Interactive probe dot */}
            <circle cx={toX(rNorm)} cy={toY(f(rNorm))} r="4.5" className="fill-rose-500" />
          </svg>
        </div>

        <div className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-600 md:col-span-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-white">
            Why Mean ⟨r⟩ &gt; Most Likely Radius (Mode):
          </p>
          <p>
            Near r = 0, wave density |ψ|² is largest, yet spherical shell area{' '}
            <MathDisplay latex="4\pi r^{2} \to 0" displayMode={false} /> shrinks to zero! The product peaks at{' '}
            <MathDisplay latex={`r_{\\mathrm{mode}} = ${modeR.toFixed(2)}a_{0}`} displayMode={false} />, while the long right tail pulls the average out to{' '}
            <MathDisplay latex={`\\langle r\\rangle = ${meanR.toFixed(2)}a_{0}`} displayMode={false} />.
          </p>
        </div>
      </div>
    </div>
  );
};

// 5. Infinitesimal Strip Transformation Visualizer for Z = X + Y & W = XY (ex-16-6-sum-prod)
export const StripCalculusWalkthrough: React.FC<{ zVal: number }> = ({ zVal }) => {
  const [mode, setMode] = useState<'sum' | 'prod'>('sum');
  const [level, setLevel] = useState(Math.min(3, Math.max(0.8, zVal)));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Why the Jacobian Factor Appears (Infinitesimal Strips in xy-Plane)
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('sum')}
            className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium ${
              mode === 'sum'
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
            }`}
          >
            Sum Z = X + Y
          </button>
          <button
            type="button"
            onClick={() => setMode('prod')}
            className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium ${
              mode === 'prod'
                ? 'bg-sky-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
            }`}
          >
            Product W = XY
          </button>
          <input
            type="range"
            min={0.6}
            max={3.0}
            step={0.1}
            value={level}
            onChange={(e) => setLevel(parseFloat(e.target.value))}
            aria-label="Slide strip value"
            className="w-24 accent-sky-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
        <div className="md:col-span-6">
          <svg
            viewBox="0 0 260 160"
            className="w-full rounded-lg border border-slate-200 bg-white dark:border-[#2A2F3A] dark:bg-[#1B1E24]"
          >
            <line x1="30" y1="138" x2="245" y2="138" className="stroke-slate-400 dark:stroke-slate-600" />
            <line x1="30" y1="15" x2="30" y2="138" className="stroke-slate-400 dark:stroke-slate-600" />
            <text x="242" y="150" className="fill-slate-500 font-mono text-[10px]">x</text>
            <text x="18" y="24" className="fill-slate-500 font-mono text-[10px]">y</text>

            {mode === 'sum' ? (
              (() => {
                // y = level - x and y = (level + 0.35) - x on [0, 3.6]
                const toX = (x: number) => 30 + (x / 3.6) * 200;
                const toY = (y: number) => 138 - (y / 3.6) * 115;
                const z1 = level;
                const z2 = level + 0.35;
                const pts = [
                  [0, z1],
                  [z1, 0],
                  [z2, 0],
                  [0, z2],
                ]
                  .map(([x, y]) => `${toX(x).toFixed(1)},${toY(y).toFixed(1)}`)
                  .join(' ');
                return (
                  <>
                    <polygon points={pts} className="fill-sky-500/35 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.2" />
                    {/* Vertical slice at x = 0.8 */}
                    <line
                      x1={toX(level * 0.4)}
                      y1={toY(level * 0.6)}
                      x2={toX(level * 0.4)}
                      y2={toY(level * 0.6 + 0.35)}
                      className="stroke-amber-500"
                      strokeWidth="3"
                    />
                    <text x={toX(level * 0.4) + 6} y={toY(level * 0.6 + 0.2)} className="fill-amber-600 font-mono text-[10px] font-bold dark:fill-amber-400">
                      dy = dz
                    </text>
                  </>
                );
              })()
            ) : (
              (() => {
                const toX = (x: number) => 30 + (x / 3.6) * 200;
                const toY = (y: number) => 138 - (y / 3.6) * 115;
                const w1 = level;
                const w2 = level + 0.5;
                const xs = Array.from({ length: 30 }, (_, i) => 0.35 + (i / 29) * 3.15);
                const top = xs
                  .map((x) => `${toX(x).toFixed(1)},${toY(Math.min(3.5, w2 / x)).toFixed(1)}`)
                  .join(' ');
                const bot = [...xs]
                  .reverse()
                  .map((x) => `${toX(x).toFixed(1)},${toY(Math.min(3.5, w1 / x)).toFixed(1)}`)
                  .join(' ');
                return (
                  <>
                    <polygon points={`${top} ${bot}`} className="fill-sky-500/35 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1" />
                    <line
                      x1={toX(1.3)}
                      y1={toY(w1 / 1.3)}
                      x2={toX(1.3)}
                      y2={toY(w2 / 1.3)}
                      className="stroke-amber-500"
                      strokeWidth="3"
                    />
                    <text x={toX(1.3) + 6} y={toY(w2 / 1.3)} className="fill-amber-600 font-mono text-[10px] font-bold dark:fill-amber-400">
                      dy = dw / |x|
                    </text>
                  </>
                );
              })()
            )}
          </svg>
        </div>

        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3.5 text-xs md:col-span-6 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          {mode === 'sum' ? (
            <>
              <p className="font-semibold text-sky-700 dark:text-sky-300">
                Convolution Strip: z = {level.toFixed(1)} to z + dz
              </p>
              <MathDisplay latex="p(z)\,dz = \int g(x)\Big[\int_{z-x}^{z+dz-x} h(y)\,dy\Big]dx" displayMode={true} />
              <p className="text-slate-600 dark:text-slate-300">
                Hold x fixed: as X + Y grows by dz, y moves by exact vertical thickness <strong>dy = dz</strong>, leaving p(z) = ∫ g(x)h(z − x)dx.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold text-sky-700 dark:text-sky-300">
                Hyperbolic Strip: w = {level.toFixed(1)} to w + dw
              </p>
              <MathDisplay latex="q(w)\,dw = \int g(x)\,h\!\left(\frac{w}{x}\right)\frac{dw}{|x|}\,dx" displayMode={true} />
              <p className="text-slate-600 dark:text-slate-300">
                Notice on the plot! At larger x, the curve y = w/x gets flatter so the vertical strip thickness shrinks to <strong>dy = dw / |x|</strong>!
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// 6. Generating Function Explorer (Geom PGF / Compound Clutch / Gaussian MGF)
export const GenFuncWalkthrough: React.FC<{
  exampleId?: string;
  params: Record<string, number>;
}> = ({ exampleId, params }) => {
  const isClutch = exampleId === 'ex-16-7-clutch-eggs' || params.lam !== undefined;
  const isGaussMgf = exampleId === 'ex-16-7-gauss-mgf' || params.sigma !== undefined;

  const [lastSim, setLastSim] = useState<{ eggs: number; chicks: number } | null>(null);
  const [derivStep, setDerivStep] = useState<0 | 1 | 2>(0);

  if (isClutch) {
    const lam = params.lam ?? 6;
    const p = (params.pPct ?? 75) / 100;
    const sampleClutch = () => {
      // Sample Poisson N ~ Po(lam)
      const L = Math.exp(-lam);
      let k = 0;
      let prod = 1;
      do {
        k++;
        prod *= Math.random();
      } while (prod > L);
      const eggs = k - 1;
      let chicks = 0;
      for (let i = 0; i < eggs; i++) if (Math.random() < p) chicks++;
      setLastSim({ eggs, chicks });
    };

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Two-Stage Compound Process: Clutch Size N ~ Po({lam}) → Hatching Chicks S
          </p>
          <button
            type="button"
            onClick={sampleClutch}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Play className="h-3.5 w-3.5" />
            Hatch Sample Clutch
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
            <p className="font-semibold text-slate-500 dark:text-slate-400">Stage 1 · Random Eggs N</p>
            <MathDisplay latex={`\\chi_{N}(t) = e^{-${lam}} e^{${lam}t}`} displayMode={true} />
            {lastSim && (
              <p className="mt-1 font-mono font-bold text-sky-700 dark:text-sky-300">
                Laid: {lastSim.eggs} eggs
              </p>
            )}
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
            <p className="font-semibold text-slate-500 dark:text-slate-400">Stage 2 · Each Egg Bernoulli(p)</p>
            <MathDisplay latex={`\\Pi_{X}(t) = ${(1 - p).toFixed(2)} + ${p.toFixed(2)}t`} displayMode={true} />
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              Each egg flips p = {(p * 100).toFixed(0)}% to hatch.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
            <p className="font-semibold text-emerald-800 dark:text-emerald-200">Compound Result S</p>
            <MathDisplay latex={`\\Pi_{S}(t) = \\chi_{N}(\\Pi_{X}(t)) \\sim \\operatorname{Po}(${(lam * p).toFixed(2)})`} displayMode={true} />
            {lastSim && (
              <p className="mt-1 font-mono font-bold text-emerald-700 dark:text-emerald-300">
                Hatched: {lastSim.chicks} / {lastSim.eggs} chicks
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (isGaussMgf) {
    const mu = params.mu ?? 5;
    const sigma = params.sigma ?? 3;
    const s2 = sigma * sigma;
    const stepLabels = [
      {
        title: 'M(0) = 1 (Area Normalization)',
        tex: `M_{X}(t) = \\exp\\!\\left(${mu}t + \\frac{1}{2}(${s2})t^{2}\\right),\\quad M_{X}(0) = 1`,
        text: 'Setting t = 0 evaluates E[e⁰] = E[1] = 1.',
      },
      {
        title: "1st Derivative M'(0) = μ",
        tex: `M'_{X}(t) = (${mu} + ${s2}t)\\,M_{X}(t) \\Rightarrow M'_{X}(0) = ${mu}`,
        text: 'Differentiating e^(μt + ½σ²t²) brings down (μ + σ²t); at t = 0 only μ survives!',
      },
      {
        title: "2nd Derivative M''(0) = σ² + μ²",
        tex: `M''_{X}(0) = ${s2} + ${mu}^{2} = ${s2 + mu * mu} \\Rightarrow V[X] = ${s2}`,
        text: "Product rule gives σ²M(t) + (μ + σ²t)²M(t). Subtracting [M'(0)]² = μ² leaves V[X] = σ²!",
      },
    ];
    const active = stepLabels[derivStep];
    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Step-by-Step MGF Moment Extraction (at t = 0)
          </p>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDerivStep(d as 0 | 1 | 2)}
                className={`min-h-[30px] rounded-md px-2.5 py-1 text-xs font-medium ${
                  derivStep === d
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
                }`}
              >
                {d === 0 ? 'M(0)' : d === 1 ? "M'(0)" : "M''(0)"}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <p className="font-semibold text-sky-700 dark:text-sky-300">{active.title}</p>
          <div className="my-1.5 overflow-x-auto text-slate-900 dark:text-sky-200">
            <MathDisplay latex={active.tex} displayMode={true} />
          </div>
          <p className="text-slate-600 dark:text-slate-300">{active.text}</p>
        </div>
      </div>
    );
  }

  // Geometric PGF Waiting Trials (ex-16-7-geom-pgf)
  const p = (params.pPct ?? 25) / 100;
  const q = 1 - p;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          Waiting-Time Decay <MathDisplay latex={`\\Pr(X = n) = q^{n-1}p`} displayMode={false} /> (p = {p.toFixed(2)}, mean = {(1 / p).toFixed(2)} trials)
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const prob = Math.pow(q, n - 1) * p;
          return (
            <div key={n} className="rounded-lg border border-slate-200 bg-white p-2.5 text-center dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
              <div className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">n = {n}</div>
              <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                {'F'.repeat(n - 1)}S
              </div>
              <div className="mt-1.5 font-mono text-xs font-bold text-sky-600 dark:text-sky-400">
                {(prob * 100).toFixed(1)}%
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">
        Each term <MathDisplay latex="q^{n-1}p\,t^{n}" displayMode={false} /> in the PGF is a geometric series that collapses cleanly to{' '}
        <MathDisplay latex="\frac{pt}{1-qt}" displayMode={false} />, letting differentiation at t = 1 replace infinite sums!
      </p>
    </div>
  );
};

// 7. Multinomial Fete Symmetry Factor Explainer (ex-16-8-fete-multinomial)
export const MultinomialWalkthrough: React.FC<{ prizeBig: number; prizeSmall: number }> = ({
  prizeBig,
  prizeSmall,
}) => {
  const [caseIdx, setCaseIdx] = useState<0 | 1 | 2>(1);
  const cases = [
    {
      title: '6 of One Color (Symmetry × 3)',
      balls: ['R', 'R', 'R', 'R', 'R', 'R'],
      why: 'Only 1 arrangement inside that color (6!/6!0!0! = 1), times 3 choices for which color (all Red, all Blue, or all Green).',
      tex: `3 \\times \\frac{6!}{6!\\,0!\\,0!}\\left(\\frac{1}{3}\\right)^{6} = \\frac{1}{243} \\quad (${prizeBig}\\text{p})`,
    },
    {
      title: '5 of One Color + 1 Different (Symmetry × 3 × 2 = × 6)',
      balls: ['R', 'R', 'R', 'R', 'R', 'B'],
      why: 'Multinomial counts positions for 5 Red + 1 Blue (6 ways). Then 3 color choices for the 5-group × 2 remaining choices for the 1-group = 6 color pairs!',
      tex: `3 \\times 2 \\times \\frac{6!}{5!\\,1!\\,0!}\\left(\\frac{1}{3}\\right)^{6} = \\frac{4}{81} \\quad (${prizeBig}\\text{p})`,
    },
    {
      title: '2 Red + 2 Blue + 2 Green (Symmetry × 1)',
      balls: ['R', 'R', 'B', 'B', 'G', 'G'],
      why: 'All three colors have identical counts (2, 2, 2), so swapping color labels gives the same outcome — no extra multiplier beyond 6!/(2!2!2!) = 90.',
      tex: `1 \\times \\frac{6!}{2!\\,2!\\,2!}\\left(\\frac{1}{3}\\right)^{6} = \\frac{10}{81} \\quad (${prizeSmall}\\text{p})`,
    },
  ];
  const cur = cases[caseIdx];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Why Symmetry Multipliers (3, 6, 1) Multiply the Multinomial Formula
        </p>
        <div className="flex flex-wrap gap-1.5">
          {['Case (i): 6 Same', 'Case (ii): 5 + 1', 'Case (iii): 2,2,2'].map((lbl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCaseIdx(idx as 0 | 1 | 2)}
              className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium ${
                caseIdx === idx
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <div className="flex flex-wrap items-center gap-2">
          {cur.balls.map((c, i) => (
            <span
              key={i}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white ${
                c === 'R' ? 'bg-rose-500' : c === 'B' ? 'bg-sky-600' : 'bg-emerald-600'
              }`}
            >
              {c}
            </span>
          ))}
          <span className="ml-2 text-xs font-semibold text-slate-900 dark:text-white">{cur.title}</span>
        </div>
        <div className="mt-2.5 overflow-x-auto text-slate-900 dark:text-sky-300">
          <MathDisplay latex={cur.tex} displayMode={true} />
        </div>
        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{cur.why}</p>
      </div>
    </div>
  );
};

// 8. Lottery Hypergeometric Interactive Matcher (ex-16-8-lottery)
export const LotteryWalkthrough: React.FC<{ N: number; draw: number; match: number }> = ({
  N,
  draw,
  match,
}) => {
  const [xSel, setXSel] = useState(match);
  useEffect(() => {
    setXSel(match);
  }, [match]);

  const winWays = nCr(draw, xSel);
  const loseWays = nCr(N - draw, draw - xSel);
  const totalWays = nCr(N, draw);
  const prob = (winWays * loseWays) / totalWays;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Hypergeometric Split: Pick {xSel} Winners &amp; {draw - xSel} Non-Winners from {N} Balls
        </p>
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: draw + 1 }, (_, x) => (
            <button
              key={x}
              type="button"
              onClick={() => setXSel(x)}
              className={`min-h-[30px] min-w-[32px] rounded-md px-2 py-1 font-mono text-xs font-semibold ${
                xSel === x
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-[#2F3542] dark:bg-[#1B1E24] dark:text-slate-300'
              }`}
            >
              x={x}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Your Ticket ({draw} balls):</span>
          {Array.from({ length: xSel }).map((_, i) => (
            <span key={`w-${i}`} className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 font-mono text-[10px] font-bold text-white">
              ✓
            </span>
          ))}
          {Array.from({ length: draw - xSel }).map((_, i) => (
            <span key={`l-${i}`} className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-300 font-mono text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
              ×
            </span>
          ))}
        </div>
        <div className="mt-2.5 overflow-x-auto text-slate-900 dark:text-sky-300">
          <MathDisplay
            latex={`\\Pr(X = ${xSel}) = \\frac{{}^{${draw}}\\mathrm{C}_{${xSel}} \\times {}^{${N - draw}}\\mathrm{C}_{${draw - xSel}}}{{}^{${N}}\\mathrm{C}_{${draw}}} = \\frac{${winWays.toLocaleString()} \\times ${loseWays.toLocaleString()}}{${totalWays.toLocaleString()}} = ${prob.toFixed(5)}`}
            displayMode={true}
          />
        </div>
        <p className="mt-1 text-slate-600 dark:text-slate-300">
          Odds: about <strong>1 in {Math.round(1 / prob).toLocaleString()}</strong> tickets match exactly {xSel} numbers.
        </p>
      </div>
    </div>
  );
};

// 9. Joint Density Heatmap f(x,y) = A(x² + y²) Explaining Negative Correlation (ex-16-12-square-corr)
export const JointHeatmapWalkthrough: React.FC<{ a: number }> = ({ a }) => {
  const rows = 5;
  const cols = 5;

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
        Why <MathDisplay latex="f(x,y) = A(x^{2}+y^{2})" displayMode={false} /> on [0, {a}]² Produces Negative Correlation r = −15/73
      </p>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
        <div className="md:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
            <div className="grid grid-cols-5 gap-1">
              {Array.from({ length: rows }).map((_, rIdx) => {
                // y goes top-down from high to low
                const yFrac = (rows - rIdx - 0.5) / rows;
                return Array.from({ length: cols }).map((_, cIdx) => {
                  const xFrac = (cIdx + 0.5) / cols;
                  const val = (xFrac * xFrac + yFrac * yFrac) / 2; // 0..1
                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      title={`x≈${(xFrac * a).toFixed(2)}, y≈${(yFrac * a).toFixed(2)}`}
                      className="flex h-8 items-center justify-center rounded-sm font-mono text-[9px] font-semibold tabular-nums"
                      style={{
                        backgroundColor: `rgba(2, 132, 199, ${(0.08 + val * 0.85).toFixed(2)})`,
                        color: val > 0.55 ? '#ffffff' : undefined,
                      }}
                    >
                      {val.toFixed(1)}
                    </div>
                  );
                });
              })}
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
              <span>(0,0) low density</span>
              <span>high x or high y</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-600 md:col-span-7 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-white">Visual Intuition:</p>
          <p>
            Near the origin (0, 0), density is zero. Conditional on X being small, Y is pushed UP into the top-left region (large y) where x² + y² is big; conditional on X being near {a}, probability stays higher even at small y (bottom-right).
          </p>
          <p>
            Balancing toward top-left and bottom-right tilts <MathDisplay latex="(X - \mu_X)(Y - \mu_Y)" displayMode={false} /> slightly negative on average →{' '}
            <MathDisplay latex="r = -\frac{15}{73} \approx -0.2055" displayMode={false} />.
          </p>
        </div>
      </div>
    </div>
  );
};

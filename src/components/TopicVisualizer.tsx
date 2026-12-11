import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { VisualizerType } from '../types/study';
import {
  binomialPmf,
  breitWignerPdf,
  chiSquaredPdf,
  factorial,
  gammaPdf,
  geometricPmf,
  nCr,
  normalCdf,
  normalPdf,
  nPr,
  poissonPmf,
} from '../utils/probabilityMath';

interface TopicVisualizerProps {
  type: VisualizerType;
  title: string;
}

type VennPreset = 'union' | 'intersection' | 'diff' | 'demorgan_union' | 'demorgan_inter';

export const TopicVisualizer: React.FC<TopicVisualizerProps> = ({ type, title }) => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-[#2A2F3A]">
        <h3 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {title}
        </h3>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Interactive Lab · Adjust controls below
        </span>
      </div>

      {type === 'venn' && <VennLab />}
      {type === 'bayes' && <BayesLab />}
      {type === 'counting' && <CountingLab />}
      {(type === 'rv-moments' || type === 'transform' || type === 'generating') && (
        <RvMomentsLab mode={type} />
      )}
      {type === 'discrete-dist' && <DiscreteDistLab />}
      {type === 'continuous-dist' && <ContinuousDistLab />}
      {type === 'clt' && <CltLab />}
      {type === 'joint-corr' && <JointCorrLab />}
    </section>
  );
};

// 16.1 Venn Diagram Explorer
const VennLab: React.FC = () => {
  const [preset, setPreset] = useState<VennPreset>('union');
  const [selectedRegion, setSelectedRegion] = useState<'onlyA' | 'both' | 'onlyB' | 'outside'>('both');

  const presetMeta: Record<VennPreset, { label: string; eq: string; active: string[] }> = {
    union: {
      label: 'A ∪ B',
      eq: 'Pr(A ∪ B) = Pr(A) + Pr(B) − Pr(A ∩ B)',
      active: ['onlyA', 'both', 'onlyB'],
    },
    intersection: {
      label: 'A ∩ B',
      eq: 'A ∩ B: outcomes belonging to both A and B simultaneously',
      active: ['both'],
    },
    diff: {
      label: 'A − B',
      eq: 'A − B = A ∩ B̄: outcomes in A that are not in B',
      active: ['onlyA'],
    },
    demorgan_union: {
      label: '‾(A ∪ B)',
      eq: "De Morgan's Law I: ‾(A ∪ B) = Ā ∩ B̄ (strictly outside both A and B)",
      active: ['outside'],
    },
    demorgan_inter: {
      label: '‾(A ∩ B)',
      eq: "De Morgan's Law II: ‾(A ∩ B) = Ā ∪ B̄ (everything except the overlap)",
      active: ['onlyA', 'onlyB', 'outside'],
    },
  };

  const regionDescriptions: Record<string, string> = {
    onlyA: 'Region i: A ∩ B̄ (in A only)',
    both: 'Region iii: A ∩ B (intersection of A and B)',
    onlyB: 'Region ii: Ā ∩ B (in B only)',
    outside: 'Region iv: Ā ∩ B̄ (in sample space S, outside A ∪ B)',
  };

  const current = presetMeta[preset];
  const isActive = (r: string) => current.active.includes(r);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-7">
        <svg viewBox="0 0 420 230" className="w-full rounded-lg border border-slate-200 bg-slate-50 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <defs>
            <clipPath id="clip-a">
              <circle cx="165" cy="115" r="72" />
            </clipPath>
            <clipPath id="clip-b">
              <circle cx="255" cy="115" r="72" />
            </clipPath>
          </defs>

          {/* Sample Space S */}
          <rect
            x="10"
            y="10"
            width="400"
            height="210"
            rx="8"
            onClick={() => setSelectedRegion('outside')}
            className={`cursor-pointer transition-colors ${
              isActive('outside')
                ? 'fill-sky-500/20 stroke-sky-500'
                : 'fill-transparent stroke-slate-300 dark:stroke-slate-700'
            }`}
            strokeWidth="1.5"
          />
          <text x="24" y="32" className="fill-slate-500 font-mono text-[12px] dark:fill-slate-400">
            S
          </text>

          {/* Circle A base */}
          <circle
            cx="165"
            cy="115"
            r="72"
            onClick={() => setSelectedRegion('onlyA')}
            className={`cursor-pointer transition-colors ${
              isActive('onlyA')
                ? 'fill-sky-500/35 stroke-sky-500'
                : 'fill-slate-200/50 stroke-slate-400 dark:fill-slate-800/60 dark:stroke-slate-600'
            }`}
            strokeWidth="1.75"
          />

          {/* Circle B base */}
          <circle
            cx="255"
            cy="115"
            r="72"
            onClick={() => setSelectedRegion('onlyB')}
            className={`cursor-pointer transition-colors ${
              isActive('onlyB')
                ? 'fill-sky-500/35 stroke-sky-500'
                : 'fill-slate-200/50 stroke-slate-400 dark:fill-slate-800/60 dark:stroke-slate-600'
            }`}
            strokeWidth="1.75"
          />

          {/* Intersection A ∩ B */}
          <g clipPath="url(#clip-a)">
            <circle
              cx="255"
              cy="115"
              r="72"
              onClick={() => setSelectedRegion('both')}
              className={`cursor-pointer transition-colors ${
                isActive('both')
                  ? 'fill-sky-500/55'
                  : 'fill-slate-100 dark:fill-[#14171C]'
              }`}
            />
          </g>

          {/* Circle outlines on top */}
          <circle cx="165" cy="115" r="72" fill="none" className="pointer-events-none stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
          <circle cx="255" cy="115" r="72" fill="none" className="pointer-events-none stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />

          <text x="125" y="118" textAnchor="middle" className="pointer-events-none fill-slate-900 font-display text-sm font-semibold dark:fill-slate-100">
            A
          </text>
          <text x="210" y="118" textAnchor="middle" className="pointer-events-none fill-slate-900 font-mono text-xs font-semibold dark:fill-slate-100">
            A∩B
          </text>
          <text x="295" y="118" textAnchor="middle" className="pointer-events-none fill-slate-900 font-display text-sm font-semibold dark:fill-slate-100">
            B
          </text>
        </svg>
      </div>

      <div className="space-y-4 lg:col-span-5">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            Select set operation to shade
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(presetMeta) as VennPreset[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPreset(key)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                  preset === key
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-300 dark:hover:bg-[#232730]'
                }`}
              >
                {presetMeta[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <p className="font-mono text-xs text-sky-700 dark:text-sky-400">{current.eq}</p>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-400">
          <span className="font-medium text-slate-900 dark:text-slate-200">Clicked Region: </span>
          {regionDescriptions[selectedRegion]}
        </div>
      </div>
    </div>
  );
};

// 16.2 Bayes' Theorem Diagnostic Explorer
const BayesLab: React.FC = () => {
  const [prevalencePct, setPrevalencePct] = useState(0.5);
  const [sensitivityPct, setSensitivityPct] = useState(95);
  const [falsePosPct, setFalsePosPct] = useState(1.0);

  const pD = prevalencePct / 100;
  const pPosGivenD = sensitivityPct / 100;
  const pPosGivenHealthy = falsePosPct / 100;

  const truePos = pD * pPosGivenD;
  const falsePos = (1 - pD) * pPosGivenHealthy;
  const pPosTotal = truePos + falsePos;
  const posterior = pPosTotal > 0 ? truePos / pPosTotal : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-6">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label className="font-medium text-slate-700 dark:text-slate-300">Prior Disease Prevalence Pr(D)</label>
            <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">{prevalencePct.toFixed(1)}%</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={20}
            step={0.1}
            value={prevalencePct}
            onChange={(e) => setPrevalencePct(parseFloat(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>

        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label className="font-medium text-slate-700 dark:text-slate-300">Test Sensitivity Pr(+ | D)</label>
            <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">{sensitivityPct.toFixed(1)}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={99.9}
            step={0.1}
            value={sensitivityPct}
            onChange={(e) => setSensitivityPct(parseFloat(e.target.value))}
            className="w-full accent-sky-600"
          />
        </div>

        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label className="font-medium text-slate-700 dark:text-slate-300">False Positive Rate Pr(+ | D̄)</label>
            <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">{falsePosPct.toFixed(1)}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={15}
            step={0.1}
            value={falsePosPct}
            onChange={(e) => setFalsePosPct(parseFloat(e.target.value))}
            className="w-full accent-amber-600"
          />
        </div>
      </div>

      <div className="flex flex-col justify-between space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-[#2A2F3A] dark:bg-[#14171C] lg:col-span-6">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">True Positive</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {(truePos * 100).toFixed(2)}%
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">False Positive</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {(falsePos * 100).toFixed(2)}%
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Posterior Pr(D | +)</p>
            <p className="font-mono text-base font-bold tabular-nums text-sky-600 dark:text-sky-400">
              {(posterior * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Share of positive tests: True Positives vs. False Positives</span>
            <span className="font-mono tabular-nums">Pr(+) = {(pPosTotal * 100).toFixed(2)}%</span>
          </div>
          <div className="flex h-5 w-full overflow-hidden rounded-md border border-slate-200 dark:border-[#2A2F3A]">
            <div
              style={{ width: `${posterior * 100}%` }}
              className="bg-sky-600 transition-all duration-150"
              title="True Positives"
            />
            <div
              style={{ width: `${(1 - posterior) * 100}%` }}
              className="bg-amber-500/80 transition-all duration-150"
              title="False Positives"
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
            <span>True Positive: {(posterior * 100).toFixed(1)}%</span>
            <span>False Alarm: {((1 - posterior) * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// 16.3 Counting & Particle Statistics Lab
const CountingLab: React.FC = () => {
  const [nParticles, setNParticles] = useState(3);
  const [gStates, setGStates] = useState(4);

  const wMB = Math.pow(gStates, nParticles); // Distinguishable particles across g states in 1 level
  const wBE = nCr(nParticles + gStates - 1, nParticles);
  const wFD = nParticles <= gStates ? nCr(gStates, nParticles) : 0;
  const perms = nParticles <= gStates ? nPr(gStates, nParticles) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label className="font-medium text-slate-700 dark:text-slate-300">Particles / Objects (nᵢ)</label>
            <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">{nParticles}</span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            step={1}
            value={nParticles}
            onChange={(e) => setNParticles(parseInt(e.target.value, 10))}
            className="w-full accent-sky-600"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label className="font-medium text-slate-700 dark:text-slate-300">Degenerate States / Choices (gᵢ)</label>
            <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">{gStates}</span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            step={1}
            value={gStates}
            onChange={(e) => setGStates(parseInt(e.target.value, 10))}
            className="w-full accent-sky-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Permutations (distinct)</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {perms.toLocaleString()}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            ᵍPₙ = {gStates}P{nParticles}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Maxwell–Boltzmann (single level)</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {wMB.toLocaleString()}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            gⁿ = {gStates}^{nParticles}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Bose–Einstein (with replacement)</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-sky-600 dark:text-sky-400">
            {wBE.toLocaleString()}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            (n+g−1)Cn = {nParticles + gStates - 1}C{nParticles}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Fermi–Dirac (Pauli exclusion)</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {wFD.toLocaleString()}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {nParticles <= gStates ? `gCn = ${gStates}C${nParticles}` : '0 (n > g forbidden)'}
          </p>
        </div>
      </div>
    </div>
  );
};

// 16.4–16.7 RV, Moments & Transform Explorer
const RvMomentsLab: React.FC<{ mode: 'rv-moments' | 'transform' | 'generating' }> = ({ mode }) => {
  const [curve, setCurve] = useState<'exp' | 'radial' | 'square'>(
    mode === 'transform' ? 'square' : 'radial'
  );
  const [cutoff, setCutoff] = useState(1.5);
  const [lambda, setLambda] = useState(1.0);

  const maxX = curve === 'square' ? 1.0 : 5.0;
  const steps = 80;

  const evalPdf = (x: number) => {
    if (curve === 'exp') return lambda * Math.exp(-lambda * x);
    if (curve === 'radial') return 4 * x * x * Math.exp(-2 * x); // a0 = 1
    // Y = X^2 for Uniform(0,1): g(y) = 1 / (2 sqrt(y))
    return x <= 0.01 ? 5.0 : 1 / (2 * Math.sqrt(x));
  };

  const evalCdf = (x: number) => {
    if (curve === 'exp') return 1 - Math.exp(-lambda * x);
    if (curve === 'radial') return 1 - Math.exp(-2 * x) * (1 + 2 * x + 2 * x * x);
    return Math.sqrt(Math.min(1, Math.max(0, x)));
  };

  const clampedCutoff = Math.min(cutoff, maxX);
  const cdfVal = evalCdf(clampedCutoff);

  const pts = useMemo(() => {
    const out: { x: number; y: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * maxX;
      out.push({ x, y: Math.min(evalPdf(x), 3.0) });
    }
    return out;
  }, [curve, lambda, maxX]);

  const maxY = Math.max(...pts.map((p) => p.y), 1.0);
  const w = 440;
  const h = 165;
  const padL = 32;
  const padB = 24;
  const padT = 12;
  const plotW = w - padL - 16;
  const plotH = h - padB - padT;

  const toSvgX = (x: number) => padL + (x / maxX) * plotW;
  const toSvgY = (y: number) => padT + plotH - (y / maxY) * plotH;

  const linePath = pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.x).toFixed(1)} ${toSvgY(p.y).toFixed(1)}`)
    .join(' ');

  const shadedPts = pts.filter((p) => p.x <= clampedCutoff);
  const areaPath =
    shadedPts.length > 1
      ? `${shadedPts
          .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.x).toFixed(1)} ${toSvgY(p.y).toFixed(1)}`)
          .join(' ')} L ${toSvgX(clampedCutoff).toFixed(1)} ${toSvgY(0).toFixed(1)} L ${toSvgX(0).toFixed(1)} ${toSvgY(0).toFixed(1)} Z`
      : '';

  const stats =
    curve === 'exp'
      ? { mean: (1 / lambda).toFixed(2), mode: '0.00', median: (Math.LN2 / lambda).toFixed(2) }
      : curve === 'radial'
        ? { mean: '1.50 a₀', mode: '1.00 a₀', median: '1.34 a₀' }
        : { mean: '0.33', mode: '0⁺', median: '0.25' };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg border border-slate-200 bg-slate-50 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <line x1={padL} y1={padT + plotH} x2={w - 16} y2={padT + plotH} className="stroke-slate-300 dark:stroke-slate-700" />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} className="stroke-slate-300 dark:stroke-slate-700" />
          {areaPath && <path d={areaPath} className="fill-sky-500/25" />}
          <path d={linePath} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
          <line
            x1={toSvgX(clampedCutoff)}
            y1={padT}
            x2={toSvgX(clampedCutoff)}
            y2={padT + plotH}
            strokeDasharray="4 3"
            className="stroke-amber-500"
            strokeWidth="1.5"
          />
          <text x={padL} y={h - 6} className="fill-slate-500 font-mono text-[10px]">0</text>
          <text x={w - 28} y={h - 6} className="fill-slate-500 font-mono text-[10px]">{maxX.toFixed(1)}</text>
        </svg>
      </div>

      <div className="space-y-4 lg:col-span-5">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => { setCurve('radial'); setCutoff(1.5); }}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${curve === 'radial' ? 'bg-sky-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-300'}`}
          >
            H 1s Radial
          </button>
          <button
            type="button"
            onClick={() => { setCurve('exp'); setCutoff(1.0); }}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${curve === 'exp' ? 'bg-sky-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-300'}`}
          >
            Exponential λe^(-λx)
          </button>
          <button
            type="button"
            onClick={() => { setCurve('square'); setCutoff(0.5); }}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${curve === 'square' ? 'bg-sky-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-300'}`}
          >
            Y = X² Transform
          </button>
        </div>

        {curve === 'exp' && (
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <label className="text-slate-700 dark:text-slate-300">Rate λ</label>
              <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{lambda.toFixed(1)}</span>
            </div>
            <input type="range" min={0.4} max={2.5} step={0.1} value={lambda} onChange={(e) => setLambda(parseFloat(e.target.value))} className="w-full accent-sky-600" />
          </div>
        )}

        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label className="text-slate-700 dark:text-slate-300">Cumulative Upper Bound x₀</label>
            <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">{clampedCutoff.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={maxX}
            step={0.05}
            value={clampedCutoff}
            onChange={(e) => setCutoff(parseFloat(e.target.value))}
            className="w-full accent-amber-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <div>
            <span className="text-slate-500 dark:text-slate-400">F(x₀) = Pr(X ≤ x₀)</span>
            <p className="font-mono text-sm font-bold tabular-nums text-sky-600 dark:text-sky-400">{cdfVal.toFixed(4)}</p>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Mean · Mode · Median</span>
            <p className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
              {stats.mean} · {stats.mode} · {stats.median}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 16.8 Discrete Distributions Lab
const DiscreteDistLab: React.FC = () => {
  const [dist, setDist] = useState<'binomial' | 'poisson' | 'geometric'>('binomial');
  const [n, setN] = useState(12);
  const [p, setP] = useState(0.4);
  const [lambda, setLambda] = useState(4.5);
  const [kTarget, setKTarget] = useState(5);

  const data = useMemo(() => {
    const bars: { x: number; prob: number }[] = [];
    if (dist === 'binomial') {
      for (let x = 0; x <= n; x++) bars.push({ x, prob: binomialPmf(x, n, p) });
    } else if (dist === 'poisson') {
      const maxK = Math.max(15, Math.ceil(lambda + 4 * Math.sqrt(lambda)));
      for (let x = 0; x <= maxK; x++) bars.push({ x, prob: poissonPmf(x, lambda) });
    } else {
      for (let x = 1; x <= 14; x++) bars.push({ x, prob: geometricPmf(x, p) });
    }
    return bars;
  }, [dist, n, p, lambda]);

  const maxProb = Math.max(...data.map((d) => d.prob), 0.15);
  const mean = dist === 'binomial' ? n * p : dist === 'poisson' ? lambda : 1 / p;
  const variance = dist === 'binomial' ? n * p * (1 - p) : dist === 'poisson' ? lambda : (1 - p) / (p * p);
  const targetProb = data.find((d) => d.x === kTarget)?.prob ?? 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <svg viewBox="0 0 460 185" className="w-full rounded-lg border border-slate-200 bg-slate-50 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <line x1="28" y1="158" x2="444" y2="158" className="stroke-slate-300 dark:stroke-slate-700" />
          {data.map((d, idx) => {
            const plotW = 410;
            const barW = Math.max(6, plotW / data.length - 4);
            const xPos = 32 + idx * (plotW / data.length);
            const barH = (d.prob / maxProb) * 130;
            const isHighlighted = d.x === kTarget;
            return (
              <g key={d.x} onClick={() => setKTarget(d.x)} className="cursor-pointer">
                <rect
                  x={xPos}
                  y={158 - barH}
                  width={barW}
                  height={barH}
                  rx="2"
                  className={isHighlighted ? 'fill-amber-500' : 'fill-sky-600/85 hover:fill-sky-500 dark:fill-sky-500/80'}
                />
                {data.length <= 20 && (
                  <text
                    x={xPos + barW / 2}
                    y="172"
                    textAnchor="middle"
                    className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400"
                  >
                    {d.x}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-3 lg:col-span-5">
        <div className="flex flex-wrap gap-1.5">
          {(['binomial', 'poisson', 'geometric'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDist(d);
                setKTarget(d === 'geometric' ? 1 : 4);
              }}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize ${
                dist === d
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-300'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {dist === 'binomial' && (
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <label className="text-slate-700 dark:text-slate-300">Trials n</label>
              <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{n}</span>
            </div>
            <input type="range" min={3} max={20} step={1} value={n} onChange={(e) => setN(parseInt(e.target.value, 10))} className="w-full accent-sky-600" />
          </div>
        )}

        {(dist === 'binomial' || dist === 'geometric') && (
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <label className="text-slate-700 dark:text-slate-300">Success Prob p</label>
              <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{p.toFixed(2)}</span>
            </div>
            <input type="range" min={0.1} max={0.9} step={0.05} value={p} onChange={(e) => setP(parseFloat(e.target.value))} className="w-full accent-sky-600" />
          </div>
        )}

        {dist === 'poisson' && (
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <label className="text-slate-700 dark:text-slate-300">Rate λ</label>
              <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{lambda.toFixed(1)}</span>
            </div>
            <input type="range" min={0.5} max={12} step={0.5} value={lambda} onChange={(e) => setLambda(parseFloat(e.target.value))} className="w-full accent-sky-600" />
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-center text-xs dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <div>
            <span className="text-slate-500 dark:text-slate-400">E[X]</span>
            <p className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">{mean.toFixed(2)}</p>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">V[X]</span>
            <p className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">{variance.toFixed(2)}</p>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Pr(X={kTarget})</span>
            <p className="font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">{targetProb.toFixed(4)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// 16.9 Continuous Distributions Lab
const ContinuousDistLab: React.FC = () => {
  const [dist, setDist] = useState<'gaussian' | 'gamma' | 'chi2' | 'bw'>('gaussian');
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1.0);
  const [paramR, setParamR] = useState(3);
  const [zBound, setZBound] = useState(1.0);

  const range =
    dist === 'gaussian'
      ? { min: -4, max: 4 }
      : dist === 'bw'
        ? { min: -5, max: 5 }
        : { min: 0.05, max: 14 };

  const evalFn = (x: number) => {
    if (dist === 'gaussian') return normalPdf(x, mu, sigma);
    if (dist === 'gamma') return gammaPdf(x, 1, paramR);
    if (dist === 'chi2') return chiSquaredPdf(x, paramR);
    return breitWignerPdf(x, mu, sigma * 2);
  };

  const pts = useMemo(() => {
    const arr: { x: number; y: number }[] = [];
    for (let i = 0; i <= 90; i++) {
      const x = range.min + (i / 90) * (range.max - range.min);
      arr.push({ x, y: evalFn(x) });
    }
    return arr;
  }, [dist, mu, sigma, paramR]);

  const maxY = Math.max(...pts.map((p) => p.y), 0.35);
  const w = 440;
  const h = 175;
  const toX = (x: number) => 24 + ((x - range.min) / (range.max - range.min)) * (w - 40);
  const toY = (y: number) => 148 - (y / maxY) * 130;

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`).join(' ');
  const shaded = dist === 'gaussian' ? pts.filter((p) => p.x >= mu - zBound * sigma && p.x <= mu + zBound * sigma) : [];
  const shadedPath =
    shaded.length > 1
      ? `${shaded.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.x).toFixed(1)} ${toY(p.y).toFixed(1)}`).join(' ')} L ${toX(shaded[shaded.length - 1].x).toFixed(1)} 148 L ${toX(shaded[0].x).toFixed(1)} 148 Z`
      : '';

  const intervalProb = dist === 'gaussian' ? normalCdf(zBound) - normalCdf(-zBound) : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg border border-slate-200 bg-slate-50 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <line x1="24" y1="148" x2={w - 16} y2="148" className="stroke-slate-300 dark:stroke-slate-700" />
          {shadedPath && <path d={shadedPath} className="fill-sky-500/25" />}
          <path d={linePath} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
          <text x="24" y="165" className="fill-slate-500 font-mono text-[10px]">{range.min.toFixed(1)}</text>
          <text x={w - 32} y="165" className="fill-slate-500 font-mono text-[10px]">{range.max.toFixed(1)}</text>
        </svg>
      </div>

      <div className="space-y-3 lg:col-span-5">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'gaussian', label: 'Gaussian' },
            { id: 'gamma', label: 'Gamma γ(1,r)' },
            { id: 'chi2', label: 'Chi-Squared χ²ₙ' },
            { id: 'bw', label: 'Breit–Wigner' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDist(item.id as typeof dist)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                dist === item.id
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {(dist === 'gaussian' || dist === 'bw') && (
          <>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <label className="text-slate-700 dark:text-slate-300">{dist === 'gaussian' ? 'Mean μ' : 'Resonance Peak x₀'}</label>
                <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{mu.toFixed(1)}</span>
              </div>
              <input type="range" min={-2} max={2} step={0.2} value={mu} onChange={(e) => setMu(parseFloat(e.target.value))} className="w-full accent-sky-600" />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <label className="text-slate-700 dark:text-slate-300">{dist === 'gaussian' ? 'Std Dev σ' : 'Half-Width Γ/2'}</label>
                <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{sigma.toFixed(2)}</span>
              </div>
              <input type="range" min={0.4} max={2.0} step={0.1} value={sigma} onChange={(e) => setSigma(parseFloat(e.target.value))} className="w-full accent-sky-600" />
            </div>
          </>
        )}

        {dist === 'gaussian' && (
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <label className="text-slate-700 dark:text-slate-300">Symmetric Band ±kσ</label>
              <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">±{zBound.toFixed(1)}σ</span>
            </div>
            <input type="range" min={0.5} max={3.0} step={0.1} value={zBound} onChange={(e) => setZBound(parseFloat(e.target.value))} className="w-full accent-amber-600" />
          </div>
        )}

        {(dist === 'gamma' || dist === 'chi2') && (
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <label className="text-slate-700 dark:text-slate-300">{dist === 'gamma' ? 'Order r' : 'Degrees of freedom n'}</label>
              <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{paramR}</span>
            </div>
            <input type="range" min={1} max={10} step={1} value={paramR} onChange={(e) => setParamR(parseInt(e.target.value, 10))} className="w-full accent-sky-600" />
          </div>
        )}

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-[#2A2F3A] dark:bg-[#14171C]">
          {dist === 'gaussian' && intervalProb !== null && (
            <p className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              Pr(|X − μ| ≤ {zBound.toFixed(1)}σ) = <span className="font-bold text-sky-600 dark:text-sky-400">{(intervalProb * 100).toFixed(2)}%</span>
            </p>
          )}
          {dist === 'gamma' && (
            <p className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              γ(1, {paramR}): Mean = {paramR}, Variance = {paramR}
            </p>
          )}
          {dist === 'chi2' && (
            <p className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              χ²_{paramR}: Mean = {paramR}, Variance = {2 * paramR}
            </p>
          )}
          {dist === 'bw' && (
            <p className="font-mono text-amber-600 dark:text-amber-400">
              Mean & Variance diverge (1/x² heavy tails); Mode = {mu.toFixed(1)}, FWHM = {(2 * sigma).toFixed(1)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// 16.10 Central Limit Theorem Simulator
const CltLab: React.FC = () => {
  const [nSample, setNSample] = useState(5);
  const [seed, setSeed] = useState(1);

  const bins = useMemo(() => {
    const numTrials = 1000;
    const numBins = 20;
    const counts = new Array(numBins).fill(0);
    // Simple deterministic LCG seeded by nSample + seed so render is pure
    let s = (nSample * 7919 + seed * 104729) % 2147483647;
    const nextRand = () => {
      s = (s * 48271) % 2147483647;
      return s / 2147483647;
    };

    for (let t = 0; t < numTrials; t++) {
      let sum = 0;
      for (let i = 0; i < nSample; i++) sum += nextRand();
      const mean = sum / nSample;
      const b = Math.min(numBins - 1, Math.floor(mean * numBins));
      counts[b]++;
    }
    return counts.map((c, i) => ({
      x: (i + 0.5) / numBins,
      density: (c / numTrials) * numBins,
    }));
  }, [nSample, seed]);

  const sigmaZ = Math.sqrt(1 / (12 * nSample));
  const maxD = Math.max(...bins.map((b) => b.density), normalPdf(0.5, 0.5, sigmaZ), 1.5);

  const w = 440;
  const h = 175;
  const toX = (x: number) => 24 + x * (w - 40);
  const toY = (d: number) => 150 - (d / maxD) * 130;

  const gaussianLine = Array.from({ length: 61 }, (_, i) => {
    const x = i / 60;
    const y = normalPdf(x, 0.5, sigmaZ);
    return `${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-lg border border-slate-200 bg-slate-50 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <line x1="24" y1="150" x2={w - 16} y2="150" className="stroke-slate-300 dark:stroke-slate-700" />
          {bins.map((b, i) => {
            const bw = (w - 40) / bins.length - 2;
            const bx = 24 + i * ((w - 40) / bins.length) + 1;
            const bh = (b.density / maxD) * 130;
            return (
              <rect
                key={i}
                x={bx}
                y={150 - bh}
                width={bw}
                height={bh}
                className="fill-sky-600/40 dark:fill-sky-500/35"
              />
            );
          })}
          <path d={gaussianLine} fill="none" className="stroke-amber-500" strokeWidth="2" />
          <text x="24" y="166" className="fill-slate-500 font-mono text-[10px]">0.0</text>
          <text x={w / 2 - 8} y="166" className="fill-slate-500 font-mono text-[10px]">0.5</text>
          <text x={w - 30} y="166" className="fill-slate-500 font-mono text-[10px]">1.0</text>
        </svg>
      </div>

      <div className="space-y-4 lg:col-span-5">
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Averaging <span className="font-mono text-slate-900 dark:text-slate-100">n</span> i.i.d. Uniform(0, 1) variables (1,000 simulated trials) vs. the theoretical CLT Gaussian overlay (amber curve).
        </p>

        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label className="text-slate-700 dark:text-slate-300">Variables averaged per trial (n)</label>
            <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">n = {nSample}</span>
          </div>
          <input type="range" min={1} max={30} step={1} value={nSample} onChange={(e) => setNSample(parseInt(e.target.value, 10))} className="w-full accent-sky-600" />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Sample Mean Std Dev σ/√n</span>
            <p className="font-mono text-sm font-bold tabular-nums text-sky-600 dark:text-sky-400">{sigmaZ.toFixed(4)}</p>
          </div>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-[#2A2F3A] dark:bg-[#1B1E24] dark:text-slate-200 dark:hover:bg-[#232730]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Resample
          </button>
        </div>
      </div>
    </div>
  );
};

// 16.11–16.12 Joint & Correlation Scatter Explorer
const JointCorrLab: React.FC = () => {
  const [r, setR] = useState(0.65);

  const points = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    let s = 424242;
    const rand = () => {
      s = (s * 48271) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < 65; i++) {
      // Box-Muller deterministic pair
      const u1 = Math.max(1e-6, rand());
      const u2 = rand();
      const z1 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const z2 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);
      const x = z1;
      const y = r * z1 + Math.sqrt(Math.max(0, 1 - r * r)) * z2;
      pts.push({ x, y });
    }
    return pts;
  }, [r]);

  // Suppose σ_X = 2, σ_Y = 2
  const cov = r * 4;
  const varSum = 4 + 4 + 2 * cov;
  const varDiff = 4 + 4 - 2 * cov;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <svg viewBox="0 0 360 190" className="w-full rounded-lg border border-slate-200 bg-slate-50 dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <line x1="20" y1="95" x2="340" y2="95" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
          <line x1="180" y1="15" x2="180" y2="175" className="stroke-slate-300 dark:stroke-slate-700" strokeDasharray="3 3" />
          {points.map((p, idx) => (
            <circle
              key={idx}
              cx={180 + p.x * 38}
              cy={95 - p.y * 26}
              r="3"
              className="fill-sky-600/80 dark:fill-sky-400/80"
            />
          ))}
        </svg>
      </div>

      <div className="space-y-4 lg:col-span-5">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label className="text-slate-700 dark:text-slate-300">Correlation Coefficient r</label>
            <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{r.toFixed(2)}</span>
          </div>
          <input type="range" min={-0.95} max={0.95} step={0.05} value={r} onChange={(e) => setR(parseFloat(e.target.value))} className="w-full accent-sky-600" />
        </div>

        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-[#2A2F3A] dark:bg-[#14171C]">
          <p className="text-slate-500 dark:text-slate-400">Assuming σ_X = 2, σ_Y = 2 (V[X] = V[Y] = 4):</p>
          <div className="grid grid-cols-3 gap-2 pt-1 font-mono tabular-nums">
            <div>
              <span className="block text-[10px] text-slate-500">Cov[X,Y]</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{cov.toFixed(2)}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-500">V[X+Y]</span>
              <span className="font-semibold text-sky-600 dark:text-sky-400">{varSum.toFixed(2)}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-500">V[X−Y]</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">{varDiff.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

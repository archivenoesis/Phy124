import React, { useState } from 'react';
import { X } from 'lucide-react';
import { binomialPmf, nCr, normalCdf, normalPdf, nPr, poissonPmf } from '../utils/probabilityMath';

interface ProbCalculatorModalProps {
  open: boolean;
  onClose: () => void;
}

export const ProbCalculatorModal: React.FC<ProbCalculatorModalProps> = ({ open, onClose }) => {
  const [mode, setMode] = useState<'normal' | 'discrete' | 'counting'>('normal');

  // Normal Z
  const [xVal, setXVal] = useState('1.5');
  const [muVal, setMuVal] = useState('0');
  const [sigmaVal, setSigmaVal] = useState('1');

  // Discrete
  const [distType, setDistType] = useState<'bin' | 'po'>('bin');
  const [nVal, setNVal] = useState('10');
  const [pVal, setPVal] = useState('0.5');
  const [lambdaVal, setLambdaVal] = useState('4');
  const [kVal, setKVal] = useState('3');

  // Counting / Bayes
  const [countN, setCountN] = useState('10');
  const [countK, setCountK] = useState('3');

  if (!open) return null;

  const x = parseFloat(xVal) || 0;
  const mu = parseFloat(muVal) || 0;
  const sigma = Math.max(0.0001, parseFloat(sigmaVal) || 1);
  const z = (x - mu) / sigma;
  const phi = normalPdf(z, 0, 1);
  const Phi = normalCdf(z, 0, 1);

  const nInt = Math.max(1, Math.min(100, parseInt(nVal, 10) || 1));
  const pNum = Math.max(0, Math.min(1, parseFloat(pVal) || 0));
  const lamNum = Math.max(0.01, parseFloat(lambdaVal) || 1);
  const kInt = Math.max(0, parseInt(kVal, 10) || 0);

  let exactP = 0;
  let cumP = 0;
  if (distType === 'bin') {
    exactP = binomialPmf(kInt, nInt, pNum);
    for (let i = 0; i <= Math.min(kInt, nInt); i++) cumP += binomialPmf(i, nInt, pNum);
  } else {
    exactP = poissonPmf(kInt, lamNum);
    for (let i = 0; i <= kInt; i++) cumP += poissonPmf(i, lamNum);
  }

  const cN = Math.max(0, Math.min(30, parseInt(countN, 10) || 0));
  const cK = Math.max(0, Math.min(cN, parseInt(countK, 10) || 0));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-[#2A2F3A]">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Probability Quick Calculator
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculator"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#232730] dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 flex gap-1.5 overflow-x-auto rounded-lg bg-slate-100 p-1 dark:bg-[#14171C]">
          {[
            { id: 'normal', label: 'Gaussian Z / Φ(z)' },
            { id: 'discrete', label: 'Binomial / Poisson' },
            { id: 'counting', label: 'nPk / nCk' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as typeof mode)}
              className={`min-h-[36px] flex-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                mode === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#232730] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mode === 'normal' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">Value x</label>
                <input
                  type="number"
                  step="0.1"
                  value={xVal}
                  onChange={(e) => setXVal(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">Mean μ</label>
                <input
                  type="number"
                  step="0.1"
                  value={muVal}
                  onChange={(e) => setMuVal(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">Std Dev σ</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.01"
                  value={sigmaVal}
                  onChange={(e) => setSigmaVal(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 dark:border-[#2A2F3A] dark:bg-[#14171C] dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs tabular-nums dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Standard Z = (x−μ)/σ</span>
                <p className="mt-0.5 text-sm font-bold text-sky-600 dark:text-sky-400">{z.toFixed(4)}</p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Φ(z) = Pr(X ≤ x)</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">{Phi.toFixed(5)}</p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">1 − Φ(z) = Pr(X &gt; x)</span>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">{(1 - Phi).toFixed(5)}</p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Density φ(z)</span>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">{phi.toFixed(5)}</p>
              </div>
            </div>
          </div>
        )}

        {mode === 'discrete' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDistType('bin')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${distType === 'bin' ? 'bg-sky-600 text-white' : 'border border-slate-200 text-slate-700 dark:border-[#2A2F3A] dark:text-slate-300'}`}
              >
                Binomial Bin(n, p)
              </button>
              <button
                type="button"
                onClick={() => setDistType('po')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${distType === 'po' ? 'bg-sky-600 text-white' : 'border border-slate-200 text-slate-700 dark:border-[#2A2F3A] dark:text-slate-300'}`}
              >
                Poisson Po(λ)
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {distType === 'bin' ? (
                <>
                  <div>
                    <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">Trials n</label>
                    <input type="number" min="1" max="100" value={nVal} onChange={(e) => setNVal(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-[#2A2F3A] dark:bg-[#14171C]" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">Prob p</label>
                    <input type="number" step="0.05" min="0" max="1" value={pVal} onChange={(e) => setPVal(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-[#2A2F3A] dark:bg-[#14171C]" />
                  </div>
                </>
              ) : (
                <div className="col-span-2">
                  <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">Rate λ</label>
                  <input type="number" step="0.5" min="0.1" value={lambdaVal} onChange={(e) => setLambdaVal(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-[#2A2F3A] dark:bg-[#14171C]" />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">Target k</label>
                <input type="number" min="0" value={kVal} onChange={(e) => setKVal(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-[#2A2F3A] dark:bg-[#14171C]" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs tabular-nums sm:grid-cols-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Pr(X = {kInt})</span>
                <p className="mt-0.5 text-sm font-bold text-sky-600 dark:text-sky-400">{exactP.toFixed(5)}</p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Pr(X ≤ {kInt})</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">{cumP.toFixed(5)}</p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Pr(X &gt; {kInt})</span>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">{Math.max(0, 1 - cumP).toFixed(5)}</p>
              </div>
            </div>
          </div>
        )}

        {mode === 'counting' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">Total objects n (≤ 30)</label>
                <input type="number" min="0" max="30" value={countN} onChange={(e) => setCountN(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-[#2A2F3A] dark:bg-[#14171C]" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">Selected k</label>
                <input type="number" min="0" max={cN} value={countK} onChange={(e) => setCountK(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-[#2A2F3A] dark:bg-[#14171C]" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs tabular-nums sm:grid-cols-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <div>
                <span className="text-slate-500 dark:text-slate-400">ⁿPₖ (ordered)</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">{nPr(cN, cK).toLocaleString()}</p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">ⁿCₖ (no repl.)</span>
                <p className="mt-0.5 text-sm font-bold text-sky-600 dark:text-sky-400">{nCr(cN, cK).toLocaleString()}</p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">ⁿ⁺ᵏ⁻¹Cₖ (w/ repl.)</span>
                <p className="mt-0.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">{nCr(cN + cK - 1, cK).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

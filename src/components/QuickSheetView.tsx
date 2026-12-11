import React from 'react';
import { MathDisplay } from './MathDisplay';

const K: React.FC<{ tex: string; inline?: boolean; className?: string }> = ({
  tex,
  inline = false,
  className = '',
}) => <MathDisplay latex={tex} displayMode={!inline} className={className} />;

export const QuickSheetView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Chapter 16 Quick Formula Sheet
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Condensed from Riley &amp; Hobson Chapter 16 Summary (pp. 691–695) and Tables 16.1–16.3.
        </p>
      </div>

      {/* Table 16.1 Discrete Distributions */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Table 16.1 · Important Discrete Distributions
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-[#2A2F3A] dark:text-slate-400">
              <tr>
                <th className="py-2 pr-4 font-medium">Distribution</th>
                <th className="py-2 pr-4 font-medium">Probability Law f(x)</th>
                <th className="py-2 pr-4 font-medium">MGF M(t)</th>
                <th className="py-2 pr-4 font-medium">Mean E[X]</th>
                <th className="py-2 font-medium">Variance V[X]</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-[#252A34]">
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Binomial <K inline tex="\operatorname{Bin}(n,p)" />
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="{}^{n}\mathrm{C}_{x}\, p^{x} q^{n-x}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="(pe^{t} + q)^{n}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K inline tex="np" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K inline tex="npq" />
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Negative Binomial
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="{}^{r+x-1}\mathrm{C}_{x}\, p^{r} q^{x}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\left(\frac{p}{1 - qe^{t}}\right)^{r}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{rq}{p}" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{rq}{p^{2}}" />
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Geometric
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="q^{x-1} p" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{pe^{t}}{1 - qe^{t}}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{1}{p}" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{q}{p^{2}}" />
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Hypergeometric
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="\frac{{}^{Np}\mathrm{C}_{x}\,{}^{Nq}\mathrm{C}_{n-x}}{{}^{N}\mathrm{C}_{n}}" />
                </td>
                <td className="py-3 pr-4 text-slate-500">—</td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K inline tex="np" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K tex="npq\,\frac{N - n}{N - 1}" />
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Poisson <K inline tex="\operatorname{Po}(\lambda)" />
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="\frac{\lambda^{x} e^{-\lambda}}{x!}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\exp\!\big[\lambda(e^{t} - 1)\big]" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K inline tex="\lambda" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K inline tex="\lambda" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
          Note: Obtain the probability generating function <K inline tex="\Pi(t)" /> from <K inline tex="M(t)" /> by substituting <K inline tex="e^{t} \to t" />.
        </p>
      </section>

      {/* Table 16.2 Continuous Distributions */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Table 16.2 · Important Continuous Distributions
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-[#2A2F3A] dark:text-slate-400">
              <tr>
                <th className="py-2 pr-4 font-medium">Distribution</th>
                <th className="py-2 pr-4 font-medium">PDF f(x)</th>
                <th className="py-2 pr-4 font-medium">MGF M(t)</th>
                <th className="py-2 pr-4 font-medium">Mean E[X]</th>
                <th className="py-2 font-medium">Variance V[X]</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-[#252A34]">
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Gaussian <K inline tex="N(\mu,\sigma^{2})" />
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="\frac{1}{\sigma\sqrt{2\pi}}\exp\!\left[-\frac{(x - \mu)^{2}}{2\sigma^{2}}\right]" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\exp\!\left(\mu t + \frac{1}{2}\sigma^{2}t^{2}\right)" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K inline tex="\mu" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K inline tex="\sigma^{2}" />
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Exponential <K inline tex="\gamma(\lambda,1)" />
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="\lambda e^{-\lambda x} \quad (x \ge 0)" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{\lambda}{\lambda - t}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{1}{\lambda}" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{1}{\lambda^{2}}" />
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Gamma <K inline tex="\gamma(\lambda,r)" />
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="\frac{\lambda}{\Gamma(r)}(\lambda x)^{r-1} e^{-\lambda x}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\left(\frac{\lambda}{\lambda - t}\right)^{r}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{r}{\lambda}" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{r}{\lambda^{2}}" />
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Chi-Squared <K inline tex="\chi^{2}_{n}" />
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="\frac{x^{\frac{n}{2}-1} e^{-x/2}}{2^{n/2}\,\Gamma(n/2)}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="(1 - 2t)^{-n/2}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K inline tex="n" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K inline tex="2n" />
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Uniform <K inline tex="U(a,b)" />
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="\frac{1}{b - a} \quad (a \le x \le b)" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{e^{bt} - e^{at}}{(b - a)t}" />
                </td>
                <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{a + b}{2}" />
                </td>
                <td className="py-3 text-slate-800 dark:text-slate-200">
                  <K tex="\frac{(b - a)^{2}}{12}" />
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-white">
                  Breit–Wigner
                </td>
                <td className="py-3 pr-4 text-sky-700 dark:text-sky-300">
                  <K tex="\frac{\Gamma / (2\pi)}{(x - x_{0})^{2} + (\Gamma / 2)^{2}}" />
                </td>
                <td className="py-3 pr-4 text-slate-500">—</td>
                <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">Diverges</td>
                <td className="py-3 text-slate-600 dark:text-slate-300">Diverges</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Generating Functions & Quantum Statistics Side-by-Side */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Generating Functions Summary
          </h2>
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <p className="text-slate-500 dark:text-slate-400">
                PGF (Discrete Only) · <K inline tex="\Pi_{X}(t) = E[t^{X}]" />
              </p>
              <div className="mt-1.5 text-slate-900 dark:text-sky-300">
                <K tex="\mu = \Pi'(1), \quad \sigma^{2} = \Pi''(1) + \Pi'(1) - \big[\Pi'(1)\big]^{2}" />
              </div>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <p className="text-slate-500 dark:text-slate-400">
                MGF (Discrete &amp; Continuous) · <K inline tex="M_{X}(t) = E[e^{tX}]" />
              </p>
              <div className="mt-1.5 text-slate-900 dark:text-sky-300">
                <K tex="E[X^{n}] = M^{(n)}(0), \quad M_{aX+b}(t) = e^{bt} M_{X}(at)" />
              </div>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <p className="text-slate-500 dark:text-slate-400">Sums of Independent RVs (Fixed N &amp; Random N)</p>
              <div className="mt-1.5 text-slate-900 dark:text-sky-300">
                <K tex="M_{\sum c_{i}X_{i}}(t) = \prod_{i} M_{X_{i}}(c_{i}t), \quad M_{S_{N}}(t) = \chi_{N}\!\big(M_{X}(t)\big)" />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Quantum Particle Statistics &amp; Joint Rules
          </h2>
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <p className="text-slate-500 dark:text-slate-400">Maxwell–Boltzmann · Bose–Einstein · Fermi–Dirac</p>
              <div className="mt-1.5 space-y-1 text-slate-900 dark:text-sky-300">
                <K tex="W_{\mathrm{MB}} = N! \prod_{i} \frac{g_{i}^{n_{i}}}{n_{i}!}" />
                <K tex="W_{\mathrm{BE}} = \prod_{i} \frac{(n_{i} + g_{i} - 1)!}{n_{i}!(g_{i} - 1)!}, \quad W_{\mathrm{FD}} = \prod_{i} \frac{g_{i}!}{n_{i}!(g_{i} - n_{i})!}" />
              </div>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <p className="text-slate-500 dark:text-slate-400">Covariance, Correlation &amp; Bounds</p>
              <div className="mt-1.5 text-slate-900 dark:text-sky-300">
                <K tex="\operatorname{Cov}[X,Y] = E[XY] - \mu_{X}\mu_{Y}, \quad r = \frac{\operatorname{Cov}[X,Y]}{\sigma_{X}\sigma_{Y}} \in [-1, 1]" />
              </div>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <p className="text-slate-500 dark:text-slate-400">Linear Variance &amp; Matrix Propagation</p>
              <div className="mt-1.5 text-slate-900 dark:text-sky-300">
                <K tex="V[aX + bY] = a^{2}V[X] + b^{2}V[Y] + 2ab\operatorname{Cov}[X,Y], \quad \mathbf{V}_{Y} = \mathbf{S}\mathbf{V}_{X}\mathbf{S}^{T}" />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Quick Standard Normal Table 16.3 Reference */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-[#2A2F3A] dark:bg-[#1B1E24]">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Standard Normal Cumulative Values <K inline tex="\Phi(z)" /> · Quick Table
        </h2>
        <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs tabular-nums sm:grid-cols-6 lg:grid-cols-9">
          {[
            ['z = 0.0', '0.5000'],
            ['z = 0.5', '0.6915'],
            ['z = 1.0', '0.8413'],
            ['z = 1.28', '0.9000'],
            ['z = 1.645', '0.9500'],
            ['z = 1.96', '0.9750'],
            ['z = 2.0', '0.9772'],
            ['z = 2.58', '0.9950'],
            ['z = 3.0', '0.9987'],
          ].map(([zLabel, val]) => (
            <div key={zLabel} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center dark:border-[#2A2F3A] dark:bg-[#14171C]">
              <div className="text-slate-500 dark:text-slate-400">{zLabel}</div>
              <div className="mt-0.5 font-bold text-sky-600 dark:text-sky-400">{val}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

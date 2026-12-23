import {useMemo, useState} from 'react';
import {ArrowRight, Calculator} from 'lucide-react';
import {
  formatMoney,
  type CurrencyCode,
  type InvestmentPlan,
} from '../data/agribusiness';

interface InvestmentCalculatorProps {
  plans: InvestmentPlan[];
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onStartInvestment: (plan: InvestmentPlan, amountNGN: number) => void;
}

const PRESET_AMOUNTS_NGN = [100000, 250000, 500000, 1000000, 2500000];

export function InvestmentCalculator({
  plans,
  currency,
  onChangeCurrency,
  onStartInvestment,
}: InvestmentCalculatorProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[1]?.id ?? plans[0].id);
  const [amountNGN, setAmountNGN] = useState<number>(500000);
  const [cycles, setCycles] = useState<number>(1);

  const plan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) ?? plans[0],
    [plans, selectedPlanId],
  );

  const effectiveAmount = Math.max(plan.minAmountNGN, amountNGN);
  const projectedProfitNGN = Math.round(effectiveAmount * (plan.roiPercent / 100) * cycles);
  const maturityTotalNGN = effectiveAmount + projectedProfitNGN;
  const totalMonths = plan.durationMonths * cycles;
  const monthlyEquivalentNGN = Math.round(projectedProfitNGN / totalMonths);

  return (
    <div className="rounded-2xl agro-glass-sheet p-6 sm:p-8 lg:p-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#A3E635]">
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            Return Estimator
          </p>
          <h2 className="font-display text-[clamp(2rem,3.4vw,2.8rem)] font-bold uppercase tracking-[0.02em] text-white leading-none">
            CALCULATE YOUR HARVEST RETURN
          </h2>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/12 self-start md:self-auto"
          role="group"
          aria-label="Select display currency"
        >
          {(['NGN', 'USD'] as CurrencyCode[]).map((code) => {
            const active = currency === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onChangeCurrency(code)}
                aria-pressed={active}
                className={`min-h-[36px] px-4 py-1.5 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'bg-[#84CC16] text-[#050805]' : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                {code === 'NGN' ? 'NGN ₦' : 'USD $'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2.5">
            <label className="block text-[13px] font-medium text-[#E2E8F0]">
              Select Investment Sector
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {plans.map((item) => {
                const active = item.id === plan.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlanId(item.id);
                      if (amountNGN < item.minAmountNGN) {
                        setAmountNGN(item.minAmountNGN);
                      }
                    }}
                    aria-pressed={active}
                    className={`text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#84CC16]/15 border-[#84CC16]/60 text-white'
                        : 'bg-white/[0.03] border-white/10 text-[#CBD5E1] hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold truncate">{item.shortTitle}</span>
                      <span className="text-[12px] font-semibold text-[#A3E635] tabular-nums shrink-0">
                        {item.roiPercent}%
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#9CA3AF] tabular-nums">
                      {item.durationMonths} mo cycle · Min {formatMoney(item.minAmountNGN, currency)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="calc-amount-slider" className="text-[13px] font-medium text-[#E2E8F0]">
                Capital Allocation
              </label>
              <span className="font-display text-[26px] font-semibold text-[#FACC15] tabular-nums">
                {formatMoney(effectiveAmount, currency)}
              </span>
            </div>

            <input
              id="calc-amount-slider"
              type="range"
              min={plan.minAmountNGN}
              max={5000000}
              step={25000}
              value={effectiveAmount}
              onChange={(event) => setAmountNGN(Number(event.target.value))}
              className="w-full agro-slider cursor-pointer"
            />

            <div className="flex flex-wrap gap-2 pt-1">
              {PRESET_AMOUNTS_NGN.filter((v) => v >= plan.minAmountNGN).map((preset) => {
                const active = effectiveAmount === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountNGN(preset)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-[12px] font-medium border tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FACC15] border-[#FACC15] text-[#050805]'
                        : 'bg-white/[0.04] border-white/12 text-[#CBD5E1] hover:border-white/30'
                    }`}
                  >
                    {formatMoney(preset, currency)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="block text-[13px] font-medium text-[#E2E8F0]">
              Reinvestment Cycles
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((count) => {
                const active = cycles === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setCycles(count)}
                    aria-pressed={active}
                    className={`min-h-[42px] px-3 py-2 rounded-xl text-[13px] font-medium border transition-colors tabular-nums cursor-pointer ${
                      active
                        ? 'bg-[#84CC16] border-[#84CC16] text-[#050805]'
                        : 'bg-white/[0.04] border-white/12 text-[#CBD5E1] hover:border-white/30'
                    }`}
                  >
                    {count} {count === 1 ? 'Cycle' : 'Cycles'} ({count * plan.durationMonths} mo)
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary output panel */}
        <div className="lg:col-span-5 rounded-2xl bg-[#070B07] border border-[#84CC16]/30 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <p className="text-[12px] uppercase tracking-[0.12em] text-[#9CA3AF]">
                Projected Maturity Value
              </p>
              <p className="mt-1 font-display text-[40px] sm:text-[46px] font-bold tracking-[0.01em] text-[#A3E635] leading-none tabular-nums">
                {formatMoney(maturityTotalNGN, currency)}
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/10 text-[14px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#9CA3AF]">Principal Invested</span>
                <span className="font-medium text-white tabular-nums">
                  {formatMoney(effectiveAmount, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#9CA3AF]">Projected Profit ({plan.roiPercent * cycles}%)</span>
                <span className="font-semibold text-[#FACC15] tabular-nums">
                  +{formatMoney(projectedProfitNGN, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#9CA3AF]">Monthly Equivalent</span>
                <span className="font-medium text-[#E2E8F0] tabular-nums">
                  +{formatMoney(monthlyEquivalentNGN, currency)}/mo
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#9CA3AF]">Total Horizon</span>
                <span className="font-medium text-white tabular-nums">{totalMonths} months</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#9CA3AF]">Payout Cadence</span>
                <span className="font-medium text-[#E2E8F0] text-right">{plan.payoutSchedule}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onStartInvestment(plan, effectiveAmount)}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] px-6 py-3 text-[14px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors whitespace-nowrap cursor-pointer"
            >
              Commit This Investment
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="text-[11px] leading-relaxed text-[#9CA3AF] text-center">
              Projections are illustrative simulations stored locally on your device for planning.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import {useEffect, useState, type FormEvent} from 'react';
import {Check, CreditCard, Landmark, Sprout, Wallet, X} from 'lucide-react';
import {
  formatMoney,
  type CurrencyCode,
  type InvestmentPlan,
  type PortfolioHolding,
} from '../data/agribusiness';

interface InvestModalProps {
  plan: InvestmentPlan | null;
  initialAmountNGN?: number;
  currency: CurrencyCode;
  onClose: () => void;
  onConfirmInvestment: (holding: PortfolioHolding) => void;
}

const PAYMENT_METHODS = [
  {id: 'Bank Transfer', label: 'Bank Transfer', icon: Landmark},
  {id: 'Debit Card', label: 'Debit Card', icon: CreditCard},
  {id: 'Agri Wallet', label: 'Agri Wallet', icon: Wallet},
] as const;

export function InvestModal({
  plan,
  initialAmountNGN,
  currency,
  onClose,
  onConfirmInvestment,
}: InvestModalProps) {
  const [units, setUnits] = useState(2);
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0].id);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!plan) return;
    const minUnits = Math.max(1, Math.ceil(plan.minAmountNGN / plan.unitPriceNGN));
    const suggestedUnits = initialAmountNGN
      ? Math.max(minUnits, Math.round(initialAmountNGN / plan.unitPriceNGN))
      : minUnits;
    setUnits(suggestedUnits);
    setConfirmed(false);
  }, [plan, initialAmountNGN]);

  useEffect(() => {
    if (!plan) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [plan, onClose]);

  if (!plan) return null;

  const minUnits = Math.max(1, Math.ceil(plan.minAmountNGN / plan.unitPriceNGN));
  const totalAmountNGN = units * plan.unitPriceNGN;
  const projectedProfitNGN = Math.round(totalAmountNGN * (plan.roiPercent / 100));
  const maturityTotalNGN = totalAmountNGN + projectedProfitNGN;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const holding: PortfolioHolding = {
      id: `ZB-${Date.now().toString().slice(-6)}`,
      planId: plan.id,
      planTitle: plan.shortTitle,
      amountNGN: totalAmountNGN,
      units,
      roiPercent: plan.roiPercent,
      durationMonths: plan.durationMonths,
      paymentMethod,
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    onConfirmInvestment(holding);
    setConfirmed(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/82 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invest-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[560px] max-h-[calc(100svh-2rem)] overflow-y-auto rounded-[24px] agro-glass-sheet p-6 sm:p-8 animate-modal-rise"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#A3E635]">
              Allocate Capital · {plan.category}
            </p>
            <h2
              id="invest-modal-title"
              className="mt-1 font-display text-[28px] font-bold uppercase tracking-[0.02em] text-white leading-tight"
            >
              {plan.shortTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close investment modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.12] transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {confirmed ? (
          <div className="py-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#84CC16]/20 border border-[#84CC16]/45 text-[#A3E635]">
              <Check className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-[26px] uppercase tracking-[0.02em] text-white">
              Allocation Added
            </h3>
            <p className="text-[14px] leading-[1.65] text-[#CBD5E1] max-w-[38ch] mx-auto">
              {units} {units === 1 ? 'unit' : 'units'} of <strong>{plan.shortTitle}</strong> (
              {formatMoney(totalAmountNGN, currency)}) recorded in your local portfolio tracker.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#84CC16] text-[14px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="overflow-hidden rounded-xl border border-white/10 aspect-[16/7] bg-black">
              <img
                src={plan.image}
                alt={plan.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Unit stepper */}
            <div className="flex items-center justify-between gap-4 rounded-xl bg-white/[0.04] border border-white/12 p-4">
              <div>
                <p className="text-[13px] font-medium text-white">Farm Units</p>
                <p className="text-[12px] text-[#9CA3AF] tabular-nums">
                  {formatMoney(plan.unitPriceNGN, currency)} per unit · Min {minUnits}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setUnits((prev) => Math.max(minUnits, prev - 1))}
                  aria-label="Decrease units"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-lg font-semibold text-white hover:border-[#84CC16] cursor-pointer"
                >
                  −
                </button>
                <span className="w-8 text-center font-display text-[22px] font-semibold text-white tabular-nums">
                  {units}
                </span>
                <button
                  type="button"
                  onClick={() => setUnits((prev) => Math.min(plan.slotsRemaining, prev + 1))}
                  aria-label="Increase units"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-lg font-semibold text-white hover:border-[#84CC16] cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Payment method */}
            <fieldset className="space-y-2.5">
              <legend className="text-[13px] font-medium text-[#E2E8F0]">Funding Method</legend>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENT_METHODS.map(({id, label, icon: Icon}) => {
                  const active = paymentMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      aria-pressed={active}
                      className={`min-h-[44px] flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl border text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#84CC16]/18 border-[#84CC16]/60 text-white'
                          : 'bg-white/[0.03] border-white/12 text-[#CBD5E1] hover:border-white/30'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 text-[#A3E635]" aria-hidden="true" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Summary */}
            <div className="rounded-xl bg-[#070B07] border border-white/10 p-4 space-y-2.5 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#9CA3AF]">Total Capital</span>
                <span className="font-semibold text-white tabular-nums">
                  {formatMoney(totalAmountNGN, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9CA3AF]">Projected Profit ({plan.roiPercent}%)</span>
                <span className="font-semibold text-[#FACC15] tabular-nums">
                  +{formatMoney(projectedProfitNGN, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="text-[#E2E8F0] font-medium">Projected Payout ({plan.durationMonths} mo)</span>
                <span className="font-display text-[20px] font-bold text-[#A3E635] tabular-nums">
                  {formatMoney(maturityTotalNGN, currency)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] px-6 py-3 text-[14px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors cursor-pointer"
            >
              <Sprout className="h-4 w-4" aria-hidden="true" />
              Confirm Simulated Investment
            </button>
            <p className="text-[11px] text-[#9CA3AF] text-center">
              Simulated investment allocation stored locally — no real funds are charged.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

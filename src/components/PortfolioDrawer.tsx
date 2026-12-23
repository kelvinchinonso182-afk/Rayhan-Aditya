import {useEffect} from 'react';
import {Bookmark, CheckCircle2, Play, Trash2, X} from 'lucide-react';
import {
  formatMoney,
  type CurrencyCode,
  type FarmVideoTour,
  type PortfolioHolding,
} from '../data/agribusiness';

interface PortfolioDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  holdings: PortfolioHolding[];
  currency: CurrencyCode;
  savedVideos: FarmVideoTour[];
  onMatureHolding: (id: string) => void;
  onRemoveHolding: (id: string) => void;
  onWatchVideo: (video: FarmVideoTour) => void;
  onExplorePlans: () => void;
}

export function PortfolioDrawer({
  isOpen,
  onClose,
  holdings,
  currency,
  savedVideos,
  onMatureHolding,
  onRemoveHolding,
  onWatchVideo,
  onExplorePlans,
}: PortfolioDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalInvestedNGN = holdings.reduce((sum, h) => sum + h.amountNGN, 0);
  const totalProjectedReturnNGN = holdings.reduce(
    (sum, h) => sum + Math.round(h.amountNGN * (1 + h.roiPercent / 100)),
    0,
  );
  const totalProfitNGN = totalProjectedReturnNGN - totalInvestedNGN;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="My Agro Portfolio"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-[460px] h-full overflow-y-auto bg-[#080B08] border-l border-[#84CC16]/25 p-6 sm:p-7 flex flex-col gap-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#A3E635]">
              Investor Workspace
            </p>
            <h2 className="mt-1 font-display text-[28px] font-bold uppercase tracking-[0.02em] text-white leading-none">
              My Agro Portfolio
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portfolio drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.12] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Summary KPI strip */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#9CA3AF]">
              Total Committed
            </p>
            <p className="mt-1 font-display text-[24px] font-semibold text-white tabular-nums">
              {formatMoney(totalInvestedNGN, currency)}
            </p>
          </div>
          <div className="rounded-xl bg-[#84CC16]/10 border border-[#84CC16]/30 p-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#A3E635]">
              Projected Gain
            </p>
            <p className="mt-1 font-display text-[24px] font-semibold text-[#FACC15] tabular-nums">
              +{formatMoney(totalProfitNGN, currency)}
            </p>
          </div>
        </div>

        {/* Holdings list */}
        <div className="space-y-3">
          <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#E2E8F0]">
            Active Farm Positions ({holdings.length})
          </h3>

          {holdings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 p-6 text-center space-y-3">
              <p className="text-[14px] text-[#9CA3AF]">
                You haven&apos;t added any agro investment positions yet.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExplorePlans();
                }}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#84CC16] px-4 py-2 text-[13px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors cursor-pointer"
              >
                Explore Investments
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {holdings.map((holding) => {
                const payoutNGN = Math.round(holding.amountNGN * (1 + holding.roiPercent / 100));
                const isMatured = holding.status === 'Matured';
                return (
                  <div
                    key={holding.id}
                    className="rounded-xl bg-white/[0.03] border border-white/10 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-[#9CA3AF] tabular-nums">
                          {holding.id} · {holding.units} {holding.units === 1 ? 'unit' : 'units'} ·{' '}
                          {holding.durationMonths} mo
                        </p>
                        <h4 className="text-[15px] font-semibold text-white mt-0.5">
                          {holding.planTitle}
                        </h4>
                      </div>
                      <span
                        className={`text-[12px] font-semibold ${
                          isMatured ? 'text-[#FACC15]' : 'text-[#A3E635]'
                        }`}
                      >
                        {holding.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[13px] tabular-nums">
                      <span className="text-[#9CA3AF]">
                        Invested: <strong className="text-white">{formatMoney(holding.amountNGN, currency)}</strong>
                      </span>
                      <span className="text-[#A3E635] font-semibold">
                        Est. {formatMoney(payoutNGN, currency)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                      {!isMatured ? (
                        <button
                          type="button"
                          onClick={() => onMatureHolding(holding.id)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-white/[0.06] px-3 py-1.5 text-[12px] font-medium text-[#A3E635] hover:bg-[#84CC16]/20 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Mark Matured
                        </button>
                      ) : (
                        <span className="text-[12px] text-[#FACC15]">Ready for withdrawal</span>
                      )}

                      <button
                        type="button"
                        onClick={() => onRemoveHolding(holding.id)}
                        aria-label={`Remove ${holding.planTitle}`}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] text-[#9CA3AF] hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Saved farm tours */}
        <div className="space-y-3 pt-4 border-t border-white/10">
          <h3 className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.1em] text-[#E2E8F0]">
            <Bookmark className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
            Saved Farm Videos ({savedVideos.length})
          </h3>
          {savedVideos.length === 0 ? (
            <p className="text-[13px] text-[#9CA3AF]">
              Bookmark any field tour video to revisit it here anytime.
            </p>
          ) : (
            <div className="space-y-2.5">
              {savedVideos.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onWatchVideo(video);
                  }}
                  className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#84CC16]/45 transition-colors cursor-pointer"
                >
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    referrerPolicy="no-referrer"
                    className="h-12 w-20 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-white truncate">{video.title}</p>
                    <p className="text-[11px] text-[#9CA3AF] tabular-nums">{video.durationLabel}</p>
                  </div>
                  <Play className="h-4 w-4 text-[#A3E635] shrink-0 mr-1" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

import {useCallback, useEffect, useState} from 'react';
import {AgroHubPage} from './components/AgroHubPage';
import {GlassAccessGate} from './components/GlassAccessGate';
import {InvestModal} from './components/InvestModal';
import {PortfolioDrawer} from './components/PortfolioDrawer';
import {SnowfallCanvas} from './components/SnowfallCanvas';
import {
  FARM_VIDEO_TOURS,
  HOLDINGS_STORAGE_KEY,
  INVESTOR_STORAGE_KEY,
  SAVED_VIDEOS_STORAGE_KEY,
  type CurrencyCode,
  type FarmVideoTour,
  type InvestmentPlan,
  type InvestorProfile,
  type PortfolioHolding,
} from './data/agribusiness';

function loadInvestor(): InvestorProfile | null {
  try {
    const raw = localStorage.getItem(INVESTOR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<InvestorProfile>;
    if (
      typeof parsed.name === 'string' &&
      parsed.name.trim().length >= 2 &&
      typeof parsed.email === 'string' &&
      parsed.email.includes('@')
    ) {
      return {
        name: parsed.name.trim(),
        email: parsed.email.trim(),
        investorType:
          typeof parsed.investorType === 'string' ? parsed.investorType : 'Individual',
        joinedAt:
          typeof parsed.joinedAt === 'string' ? parsed.joinedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function loadHoldings(): PortfolioHolding[] {
  try {
    const raw = localStorage.getItem(HOLDINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PortfolioHolding[]) : [];
  } catch {
    return [];
  }
}

function loadSavedVideos(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_VIDEOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [investor, setInvestor] = useState<InvestorProfile | null>(() => loadInvestor());
  const [isGateExiting, setIsGateExiting] = useState(false);
  const [showGate, setShowGate] = useState<boolean>(() => loadInvestor() === null);
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [holdings, setHoldings] = useState<PortfolioHolding[]>(() => loadHoldings());
  const [savedVideoIds, setSavedVideoIds] = useState<string[]>(() => loadSavedVideos());
  const [activeInvestPlan, setActiveInvestPlan] = useState<InvestmentPlan | null>(null);
  const [suggestedAmountNGN, setSuggestedAmountNGN] = useState<number | undefined>(undefined);
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string>(FARM_VIDEO_TOURS[0].id);

  const isLocked = showGate;

  // Lock page scrolling while gate or modals are open
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    if (isLocked || activeInvestPlan || portfolioOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isLocked, activeInvestPlan, portfolioOpen]);

  const handleEnter = useCallback((profile: InvestorProfile) => {
    try {
      localStorage.setItem(INVESTOR_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Allow unlocking even if storage is unavailable
    }
    setInvestor(profile);
    setIsGateExiting(true);
    window.setTimeout(() => {
      setShowGate(false);
      setIsGateExiting(false);
      window.scrollTo({top: 0, behavior: 'auto'});
    }, 480);
  }, []);

  const handleSignOut = useCallback(() => {
    try {
      localStorage.removeItem(INVESTOR_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    setPortfolioOpen(false);
    setActiveInvestPlan(null);
    setInvestor(null);
    setShowGate(true);
    setIsGateExiting(false);
    window.scrollTo({top: 0, behavior: 'auto'});
  }, []);

  const handleConfirmInvestment = useCallback((holding: PortfolioHolding) => {
    setHoldings((prev) => {
      const next = [holding, ...prev];
      try {
        localStorage.setItem(HOLDINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const handleMatureHolding = useCallback((id: string) => {
    setHoldings((prev) => {
      const next = prev.map((h) => (h.id === id ? {...h, status: 'Matured' as const} : h));
      try {
        localStorage.setItem(HOLDINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const handleRemoveHolding = useCallback((id: string) => {
    setHoldings((prev) => {
      const next = prev.filter((h) => h.id !== id);
      try {
        localStorage.setItem(HOLDINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const handleToggleSaveVideo = useCallback((videoId: string) => {
    setSavedVideoIds((prev) => {
      const next = prev.includes(videoId)
        ? prev.filter((id) => id !== videoId)
        : [videoId, ...prev];
      try {
        localStorage.setItem(SAVED_VIDEOS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const handleOpenInvestModal = useCallback((plan: InvestmentPlan, amountNGN?: number) => {
    setSuggestedAmountNGN(amountNGN);
    setActiveInvestPlan(plan);
  }, []);

  const handleWatchSavedVideo = useCallback((video: FarmVideoTour) => {
    setActiveVideoId(video.id);
    const el = document.getElementById('videos');
    if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
  }, []);

  const savedVideoObjects = FARM_VIDEO_TOURS.filter((v) => savedVideoIds.includes(v.id));

  return (
    <div className="min-h-screen bg-[#050507] text-[#F4F7F2]">
      <AgroHubPage
        investor={investor}
        isLocked={isLocked}
        currency={currency}
        onChangeCurrency={setCurrency}
        holdingsCount={holdings.length}
        savedVideoIds={savedVideoIds}
        activeVideoId={activeVideoId}
        onSelectVideoId={setActiveVideoId}
        onToggleSaveVideo={handleToggleSaveVideo}
        onOpenInvestModal={handleOpenInvestModal}
        onOpenPortfolio={() => setPortfolioOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Keep the subtle snowy ambient background drift requested earlier */}
      <SnowfallCanvas intensity="subtle" />

      {showGate && <GlassAccessGate onEnter={handleEnter} isExiting={isGateExiting} />}

      {!isLocked && (
        <>
          <InvestModal
            plan={activeInvestPlan}
            initialAmountNGN={suggestedAmountNGN}
            currency={currency}
            onClose={() => setActiveInvestPlan(null)}
            onConfirmInvestment={handleConfirmInvestment}
          />
          <PortfolioDrawer
            isOpen={portfolioOpen}
            onClose={() => setPortfolioOpen(false)}
            holdings={holdings}
            currency={currency}
            savedVideos={savedVideoObjects}
            onMatureHolding={handleMatureHolding}
            onRemoveHolding={handleRemoveHolding}
            onWatchVideo={handleWatchSavedVideo}
            onExplorePlans={() => {
              const el = document.getElementById('investments');
              if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
            }}
          />
        </>
      )}
    </div>
  );
}

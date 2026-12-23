import {useEffect, useMemo, useState, type FormEvent} from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  Briefcase,
  Check,
  Copy,
  Droplets,
  GraduationCap,
  Instagram,
  Leaf,
  Lock,
  Mail,
  MapPin,
  Pause,
  Phone,
  Play,
  Send,
  Sprout,
  Tractor,
  Warehouse,
} from 'lucide-react';
import {
  ADVISORY_STORAGE_KEY,
  FARM_VIDEO_TOURS,
  formatMoney,
  HERO_REEL_SCENES,
  HUB_METRICS,
  INVESTMENT_PLANS,
  ZEEBROAD_CONTACT,
  type AdvisoryRequest,
  type CurrencyCode,
  type FarmVideoTour,
  type InvestmentPlan,
  type InvestorProfile,
  type PlanFilter,
} from '../data/agribusiness';
import {FarmVideoShowcase} from './FarmVideoPlayer';
import {InvestmentCalculator} from './InvestmentCalculator';

interface AgroHubPageProps {
  investor: InvestorProfile | null;
  isLocked: boolean;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  holdingsCount: number;
  savedVideoIds: string[];
  activeVideoId: string;
  onSelectVideoId: (videoId: string) => void;
  onToggleSaveVideo: (videoId: string) => void;
  onOpenInvestModal: (plan: InvestmentPlan, suggestedAmountNGN?: number) => void;
  onOpenPortfolio: () => void;
  onSignOut: () => void;
}

const PLAN_FILTERS: PlanFilter[] = ['All', 'Short Cycle', 'High Yield', 'Long-Term'];

function ServiceIcon({id}: {id: string}) {
  switch (id) {
    case 'food-production':
      return <Sprout className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />;
    case 'greenhouse-farming':
      return <Warehouse className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />;
    case 'hydroponics-system':
      return <Droplets className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />;
    case 'seed-production':
      return <Leaf className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />;
    case 'farmland-acquisition':
      return <Tractor className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />;
    default:
      return <GraduationCap className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />;
  }
}

export function AgroHubPage({
  investor,
  isLocked,
  currency,
  onChangeCurrency,
  holdingsCount,
  savedVideoIds,
  activeVideoId,
  onSelectVideoId,
  onToggleSaveVideo,
  onOpenInvestModal,
  onOpenPortfolio,
  onSignOut,
}: AgroHubPageProps) {
  const [selectedFilter, setSelectedFilter] = useState<PlanFilter>('All');
  const [fullscreenVideo, setFullscreenVideo] = useState<FarmVideoTour | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [heroReelPlaying, setHeroReelPlaying] = useState(true);

  // Advisory inquiry form state
  const [advName, setAdvName] = useState(investor?.name ?? '');
  const [advEmail, setAdvEmail] = useState(investor?.email ?? '');
  const [advPhone, setAdvPhone] = useState('');
  const [advTopic, setAdvTopic] = useState('Investment Advisory');
  const [advMessage, setAdvMessage] = useState('');
  const [advError, setAdvError] = useState<string | null>(null);
  const [advSubmitted, setAdvSubmitted] = useState(false);

  useEffect(() => {
    if (investor) {
      setAdvName((prev) => prev || investor.name);
      setAdvEmail((prev) => prev || investor.email);
    }
  }, [investor]);

  useEffect(() => {
    if (isLocked) return;
    const handleScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, {passive: true});
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLocked]);

  // Auto-advance the hero farming & cattle reel smoothly every 4.5s
  useEffect(() => {
    if (isLocked || !heroReelPlaying) return;
    const timer = window.setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % HERO_REEL_SCENES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isLocked, heroReelPlaying]);

  const activeHeroScene = HERO_REEL_SCENES[heroSlideIndex] ?? HERO_REEL_SCENES[0];

  const filteredPlans = useMemo(() => {
    if (selectedFilter === 'All') return INVESTMENT_PLANS;
    return INVESTMENT_PLANS.filter((plan) => plan.category === selectedFilter);
  }, [selectedFilter]);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Allow inline confirmation in restricted preview frames
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleWatchLinkedVideo = (videoId: string) => {
    onSelectVideoId(videoId);
    const section = document.getElementById('videos');
    if (section) {
      section.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleInvestByPlanId = (planId: string) => {
    const plan = INVESTMENT_PLANS.find((p) => p.id === planId) ?? INVESTMENT_PLANS[0];
    onOpenInvestModal(plan);
  };

  const handleAdvisorySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (advName.trim().length < 2) {
      setAdvError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(advEmail.trim())) {
      setAdvError('Please enter a valid email address.');
      return;
    }
    if (advMessage.trim().length < 10) {
      setAdvError('Please share a short note about what you need (at least 10 characters).');
      return;
    }

    const request: AdvisoryRequest = {
      id: `${Date.now()}`,
      name: advName.trim(),
      email: advEmail.trim().toLowerCase(),
      phone: advPhone.trim(),
      topic: advTopic,
      message: advMessage.trim(),
      createdAt: new Date().toISOString(),
    };

    try {
      const existingRaw = localStorage.getItem(ADVISORY_STORAGE_KEY);
      const existing: AdvisoryRequest[] = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(ADVISORY_STORAGE_KEY, JSON.stringify([request, ...existing]));
    } catch {
      // Ignore storage quota issues
    }

    setAdvError(null);
    setAdvSubmitted(true);
    setAdvMessage('');
  };

  return (
    <div
      className={`relative min-h-screen bg-[#050507] text-[#F4F7F2] agro-ambient-bg transition-all duration-700 smooth-ease ${
        isLocked
          ? 'h-screen overflow-hidden blur-[10px] scale-[0.985] select-none pointer-events-none'
          : 'blur-0 scale-100'
      }`}
      aria-hidden={isLocked}
      inert={isLocked}
    >
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 agro-glass-nav">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#hero"
            className="font-display text-[20px] font-bold uppercase tracking-[0.04em] text-white whitespace-nowrap shrink-0"
          >
            ZeeBroad Agro
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#CBD5E1]"
          >
            <a
              href="#investments"
              className="hover:text-[#A3E635] transition-colors whitespace-nowrap shrink-0"
            >
              Investments
            </a>
            <a
              href="#videos"
              className="hover:text-[#A3E635] transition-colors whitespace-nowrap shrink-0"
            >
              Farm Videos
            </a>
            <a
              href="#calculator"
              className="hover:text-[#A3E635] transition-colors whitespace-nowrap shrink-0"
            >
              Calculator
            </a>
            <a
              href="#contact"
              className="hover:text-[#A3E635] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenPortfolio}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#84CC16] px-4 py-2 text-[13px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            My Portfolio{holdingsCount > 0 ? ` (${holdingsCount})` : ''}
          </button>
        </div>

        {/* Scroll progress hairline */}
        <div className="h-[2px] w-full bg-transparent overflow-hidden" aria-hidden="true">
          <div
            className="h-full w-full bg-gradient-to-r from-[#65A30D] via-[#84CC16] to-[#FACC15] origin-left transition-transform duration-100 ease-out"
            style={{transform: `scaleX(${scrollProgress})`}}
          />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1200px] px-6 sm:px-8">
        {/* Scrollable, Cleanly Squared Hero Section */}
        <section id="hero" className="pt-10 sm:pt-14 pb-16 sm:pb-20 scroll-mt-16">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#A3E635]">
              Osogbo, Osun State · Commercial Agribusiness Hub
            </p>
            <button
              type="button"
              onClick={() => onChangeCurrency(currency === 'NGN' ? 'USD' : 'NGN')}
              className="text-[12px] font-medium text-[#CBD5E1] hover:text-[#FACC15] transition-colors whitespace-nowrap cursor-pointer"
            >
              Currency: {currency === 'NGN' ? 'NGN ₦' : 'USD $'} · Switch
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left headline & investment proposition */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#84CC16] text-[#050805]">
                    <Sprout className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-[13px] font-medium uppercase tracking-[0.14em] text-[#FEF08A]">
                    Where innovation integrates food surplus
                  </span>
                </div>

                <h1
                  className="font-display text-[clamp(3rem,6.4vw,5.4rem)] font-bold uppercase tracking-[0.015em] leading-[0.91]"
                  style={{textWrap: 'balance'}}
                >
                  <span className="agro-brand-gradient block">ZEEBROAD</span>
                  <span className="agro-gold-gradient block">AGRIBUSINESS HUB</span>
                </h1>

                <p className="text-[16px] leading-[1.7] text-[#CBD5E1] max-w-[52ch]">
                  Invest directly in real food production, greenhouse farming, hydroponics, seed
                  multiplication, farmland acquisition, and agribusiness advisory—backed by live
                  virtual field tours from our Osogbo hub.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#investments"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#84CC16] px-6 py-3 text-[14px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors whitespace-nowrap"
                >
                  Explore All Investments
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#videos"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-6 py-3 text-[14px] font-medium text-white hover:border-[#84CC16]/60 hover:bg-white/[0.08] transition-colors whitespace-nowrap"
                >
                  <Play className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                  Watch Farm Videos
                </a>
              </div>
            </div>

            {/* Right crisp square-balanced live hero farming & cattle video reel */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[360px] sm:min-h-[430px] lg:aspect-square overflow-hidden rounded-xl border border-[#84CC16]/35 bg-black shadow-[0_32px_80px_-28px_rgba(0,0,0,0.92),0_0_50px_-24px_rgba(132,204,22,0.28)]">
                {HERO_REEL_SCENES.map((scene, idx) => {
                  const isActive = idx === heroSlideIndex;
                  return (
                    <img
                      key={scene.id}
                      src={scene.image}
                      alt={scene.label}
                      referrerPolicy="no-referrer"
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                        idx % 2 === 0 ? 'cinema-motion-pan' : 'cinema-motion-zoom'
                      } ${heroReelPlaying ? '' : 'cinema-paused'} ${
                        isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10'
                      }`}
                    />
                  );
                })}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/88 via-black/10 to-black/28"
                />

                {/* Top bar inside hero reel */}
                <div className="absolute inset-x-4 top-4 z-20 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    {HERO_REEL_SCENES.map((scene, idx) => (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => setHeroSlideIndex(idx)}
                        aria-label={`Show ${scene.label}`}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === heroSlideIndex
                            ? 'w-7 bg-[#84CC16]'
                            : 'w-2 bg-white/40 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setHeroReelPlaying((prev) => !prev)}
                    aria-label={heroReelPlaying ? 'Pause hero video reel' : 'Play hero video reel'}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white hover:border-[#84CC16] transition-colors cursor-pointer"
                  >
                    {heroReelPlaying ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5 ml-0.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Bottom scene switcher & watch CTA */}
                <div className="absolute left-4 right-4 bottom-4 z-20 flex flex-wrap items-end justify-between gap-4 rounded-xl bg-black/72 backdrop-blur-md border border-white/15 px-4 py-3.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3E635]">
                      {activeHeroScene.detail}
                    </p>
                    <p className="text-[15px] font-semibold text-white truncate">
                      {activeHeroScene.label}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleWatchLinkedVideo(activeHeroScene.videoId)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#84CC16] px-3.5 py-2 text-[12px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Watch Full Tour
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width metrics row directly below hero split */}
          <div className="mt-12 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pt-8 border-t border-white/10">
            {HUB_METRICS.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <p className="font-display text-[36px] sm:text-[42px] font-bold tracking-[0.01em] text-[#A3E635] leading-none tabular-nums">
                  {metric.value}
                </p>
                <p className="pt-1 text-[14px] font-semibold text-white">{metric.label}</p>
                <p className="text-[12px] text-[#9CA3AF]">{metric.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* All 6 Commercial Services & Investment Plans */}
        <section
          id="investments"
          className="py-16 sm:py-20 border-t border-white/10 scroll-mt-16"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-1.5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#A3E635]">
                We commercialize on these following services
              </p>
              <h2 className="font-display text-[clamp(2.2rem,3.6vw,3rem)] font-bold uppercase tracking-[0.02em] text-white leading-none">
                INVESTMENT OPPORTUNITIES
              </h2>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/12"
              role="tablist"
              aria-label="Filter investment plans"
            >
              {PLAN_FILTERS.map((filter) => {
                const active = selectedFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedFilter(filter)}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'bg-[#84CC16] text-[#050805]' : 'text-[#CBD5E1] hover:text-white'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPlans.map((plan) => {
              const filledPct = Math.round(
                ((plan.totalSlots - plan.slotsRemaining) / plan.totalSlots) * 100,
              );
              return (
                <article
                  key={plan.id}
                  className="agro-glass-card rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-black">
                      <img
                        src={plan.image}
                        alt={plan.imageAlt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 smooth-ease hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0D0A] via-transparent to-black/25"
                      />
                    </div>

                    <div className="p-5 space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-[12px] text-[#9CA3AF]">
                          <span className="font-display text-[15px] font-semibold text-[#A3E635] tabular-nums">
                            {plan.index}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{plan.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{plan.riskLevel}</span>
                        </div>
                        <ServiceIcon id={plan.id} />
                      </div>

                      <h3 className="font-display text-[22px] font-semibold uppercase tracking-[0.02em] text-white leading-snug">
                        {plan.title}
                      </h3>

                      <p className="text-[13px] leading-[1.6] text-[#CBD5E1]">
                        {plan.description}
                      </p>

                      <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10">
                        <div>
                          <p className="text-[11px] text-[#9CA3AF]">Est. ROI</p>
                          <p className="font-display text-[22px] font-bold text-[#FACC15] tabular-nums leading-tight">
                            {plan.roiPercent}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#9CA3AF]">Duration</p>
                          <p className="font-display text-[22px] font-bold text-white tabular-nums leading-tight">
                            {plan.durationMonths}mo
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#9CA3AF]">Min Entry</p>
                          <p className="font-display text-[18px] font-bold text-[#A3E635] tabular-nums leading-tight pt-0.5">
                            {formatMoney(plan.minAmountNGN, currency)}
                          </p>
                        </div>
                      </div>

                      {/* Slot availability bar */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] tabular-nums">
                          <span>Allocation Progress</span>
                          <span>
                            {plan.slotsRemaining} of {plan.totalSlots} slots open
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#65A30D] to-[#FACC15]"
                            style={{width: `${filledPct}%`}}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenInvestModal(plan)}
                      className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] px-4 py-2 text-[13px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Invest Now
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleWatchLinkedVideo(plan.linkedVideoId)}
                      aria-label={`Watch farm video for ${plan.shortTitle}`}
                      className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-[13px] font-medium text-white hover:border-[#84CC16]/55 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
                      Video
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Farm Videos & Virtual Field Tours */}
        <section
          id="videos"
          className="py-16 sm:py-20 border-t border-white/10 scroll-mt-16"
        >
          <div className="mb-10 space-y-2">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FACC15]">
              Live Estate Walkthroughs &amp; Field Reels
            </p>
            <h2 className="font-display text-[clamp(2.2rem,3.6vw,3rem)] font-bold uppercase tracking-[0.02em] text-white leading-none">
              FARM VIDEOS &amp; TOURS
            </h2>
            <p className="text-[15px] text-[#9CA3AF] max-w-[60ch]">
              Preview mechanized operations, greenhouse rows, vertical hydroponics, and nursery
              seedlings with smooth animated chapters, timeline scrubbing, and saved favorites.
            </p>
          </div>

          <FarmVideoShowcase
            videos={FARM_VIDEO_TOURS}
            activeVideoId={activeVideoId}
            onSelectVideo={onSelectVideoId}
            savedVideoIds={savedVideoIds}
            onToggleSaveVideo={onToggleSaveVideo}
            onInvestPlan={handleInvestByPlanId}
            fullscreenVideo={fullscreenVideo}
            onOpenFullscreen={setFullscreenVideo}
            onCloseFullscreen={() => setFullscreenVideo(null)}
          />
        </section>

        {/* Interactive Investment Return Calculator */}
        <section
          id="calculator"
          className="py-16 sm:py-20 border-t border-white/10 scroll-mt-16"
        >
          <InvestmentCalculator
            plans={INVESTMENT_PLANS}
            currency={currency}
            onChangeCurrency={onChangeCurrency}
            onStartInvestment={(plan, amountNGN) => onOpenInvestModal(plan, amountNGN)}
          />
        </section>

        {/* Contact, Osogbo Office & Advisory Request Section */}
        <section
          id="contact"
          className="py-16 sm:py-24 border-t border-white/10 scroll-mt-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 space-y-8">
              <div className="space-y-3">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#A3E635]">
                  Connect With ZeeBroad Agro
                </p>
                <h2 className="font-display text-[clamp(2.2rem,3.8vw,3.4rem)] font-bold uppercase tracking-[0.015em] text-white leading-[0.98]">
                  OFFICE &amp; ADVISORY DESK
                </h2>
                <p className="text-[15px] leading-[1.7] text-[#CBD5E1] max-w-[48ch]">
                  Visit our Osogbo hub or reach out via Call/WhatsApp for farmland tours, investor
                  briefings, greenhouse builds, and agribusiness training cohorts.
                </p>
              </div>

              <div className="space-y-4">
                {/* Office address */}
                <div className="flex items-start gap-4 py-3 border-b border-white/10">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#84CC16]/12 border border-[#84CC16]/30">
                    <MapPin className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#9CA3AF]">
                      Office Address
                    </p>
                    <p className="text-[14px] font-medium text-white leading-relaxed">
                      {ZEEBROAD_CONTACT.address}
                    </p>
                  </div>
                </div>

                {/* Phones */}
                <div className="flex items-start justify-between gap-4 py-3 border-b border-white/10">
                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#84CC16]/12 border border-[#84CC16]/30">
                      <Phone className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#9CA3AF]">
                        Call / WhatsApp
                      </p>
                      <div className="flex flex-wrap gap-3 text-[14px] font-medium text-white tabular-nums">
                        {ZEEBROAD_CONTACT.phones.map((phone) => (
                          <button
                            key={phone}
                            type="button"
                            onClick={() => handleCopy(phone, phone)}
                            className="inline-flex items-center gap-1.5 hover:text-[#A3E635] transition-colors cursor-pointer"
                          >
                            {phone}
                            {copiedKey === phone ? (
                              <Check className="h-3.5 w-3.5 text-[#A3E635]" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3 w-3 text-[#9CA3AF]" aria-hidden="true" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center justify-between gap-4 py-3 border-b border-white/10">
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#84CC16]/12 border border-[#84CC16]/30">
                      <Mail className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#9CA3AF]">
                        Email
                      </p>
                      <p className="text-[14px] font-medium text-white truncate">
                        {ZEEBROAD_CONTACT.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', ZEEBROAD_CONTACT.email)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-[#CBD5E1] hover:text-white hover:bg-white/[0.08] transition-colors shrink-0 cursor-pointer"
                  >
                    {copiedKey === 'email' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#A3E635]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                {/* Social handles */}
                <div className="flex items-center gap-4 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FACC15]/12 border border-[#FACC15]/30">
                    <Instagram className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                  </span>
                  <div className="space-y-0.5 text-[14px]">
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#9CA3AF]">
                      Social Handles
                    </p>
                    <p className="text-white font-medium">
                      Facebook: {ZEEBROAD_CONTACT.facebook} · Instagram: {ZEEBROAD_CONTACT.instagram}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Consultation / Advisory request form */}
            <div className="lg:col-span-6 rounded-2xl agro-glass-sheet p-6 sm:p-8">
              <div className="space-y-1.5 mb-6">
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#FACC15]">
                  Request Consultation
                </p>
                <h3 className="font-display text-[26px] font-bold uppercase tracking-[0.02em] text-white">
                  Book Farm Visit or Advisory
                </h3>
              </div>

              {advSubmitted ? (
                <div className="py-10 text-center space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#84CC16]/20 border border-[#84CC16]/45 text-[#A3E635]">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h4 className="font-display text-[24px] uppercase text-white">Request Recorded</h4>
                  <p className="text-[14px] text-[#CBD5E1] max-w-[38ch] mx-auto">
                    Thank you, {advName}. Our Osogbo advisory desk has saved your consultation
                    note for {advTopic}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAdvSubmitted(false)}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-white/[0.08] border border-white/15 text-[13px] font-medium text-white hover:border-[#84CC16] transition-colors cursor-pointer"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAdvisorySubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="adv-name" className="text-[13px] font-medium text-[#E2E8F0]">
                        Full Name
                      </label>
                      <input
                        id="adv-name"
                        type="text"
                        value={advName}
                        onChange={(event) => setAdvName(event.target.value)}
                        placeholder="Your name"
                        className="w-full h-11 px-3.5 rounded-xl text-[14px] placeholder:text-[#6B7280] agro-glass-input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="adv-phone" className="text-[13px] font-medium text-[#E2E8F0]">
                        Phone / WhatsApp
                      </label>
                      <input
                        id="adv-phone"
                        type="tel"
                        value={advPhone}
                        onChange={(event) => setAdvPhone(event.target.value)}
                        placeholder="0706..."
                        className="w-full h-11 px-3.5 rounded-xl text-[14px] placeholder:text-[#6B7280] agro-glass-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="adv-email" className="text-[13px] font-medium text-[#E2E8F0]">
                        Email Address
                      </label>
                      <input
                        id="adv-email"
                        type="email"
                        value={advEmail}
                        onChange={(event) => setAdvEmail(event.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-11 px-3.5 rounded-xl text-[14px] placeholder:text-[#6B7280] agro-glass-input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="adv-topic" className="text-[13px] font-medium text-[#E2E8F0]">
                        Topic
                      </label>
                      <select
                        id="adv-topic"
                        value={advTopic}
                        onChange={(event) => setAdvTopic(event.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl text-[14px] bg-[#121812] text-white border border-white/15 focus:outline-none focus:border-[#84CC16]"
                      >
                        <option value="Investment Advisory">Investment Advisory</option>
                        <option value="Greenhouse Setup">Greenhouse Setup</option>
                        <option value="Hydroponics System">Hydroponics System</option>
                        <option value="Farmland Inspection">Farmland Inspection</option>
                        <option value="Agribusiness Training">Agribusiness Training</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="adv-message" className="text-[13px] font-medium text-[#E2E8F0]">
                      Message
                    </label>
                    <textarea
                      id="adv-message"
                      rows={3}
                      value={advMessage}
                      onChange={(event) => setAdvMessage(event.target.value)}
                      placeholder="Tell us about your investment goals, preferred sector, or tour dates."
                      className="w-full p-3.5 rounded-xl text-[14px] placeholder:text-[#6B7280] agro-glass-input resize-none"
                    />
                  </div>

                  {advError && (
                    <p
                      role="alert"
                      className="text-[13px] font-medium text-[#FECACA] bg-red-500/12 border border-red-400/30 rounded-xl px-3.5 py-2.5"
                    >
                      {advError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] px-6 py-3 text-[14px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send Advisory Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#070907]">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#9CA3AF]">
            <span className="font-medium text-white">© 2026 ZeeBroad Agro</span>
            <span aria-hidden="true">·</span>
            <span>Osogbo, Osun State</span>
            {investor && (
              <>
                <span aria-hidden="true">·</span>
                <span>Investor: {investor.name}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#CBD5E1] hover:text-[#A3E635] hover:bg-white/[0.06] border border-transparent hover:border-white/15 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Lock &amp; Sign Out
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
              className="inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium text-white bg-white/[0.05] border border-white/15 hover:border-[#84CC16]/50 transition-colors whitespace-nowrap cursor-pointer"
            >
              Top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import {useState, type FormEvent} from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sprout,
  User,
} from 'lucide-react';
import {
  AGRO_ASSETS,
  HUB_METRICS,
  INVESTOR_TYPES,
  type InvestorProfile,
} from '../data/agribusiness';

interface GlassAccessGateProps {
  onEnter: (profile: InvestorProfile) => void;
  isExiting: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function GlassAccessGate({onEnter, isExiting}: GlassAccessGateProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [investorType, setInvestorType] = useState<string>(INVESTOR_TYPES[0]);
  const [error, setError] = useState<string | null>(null);

  const isNameValid = name.trim().length >= 2;
  const isEmailValid = EMAIL_PATTERN.test(email.trim());
  const isPasswordValid = password.trim().length >= 4;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isNameValid) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isEmailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isPasswordValid) {
      setError('Please enter a password (at least 4 characters).');
      return;
    }
    setError(null);
    // Only persist non-sensitive profile data; never store raw passwords locally.
    onEnter({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      investorType,
      joinedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 transition-all duration-500 smooth-ease ${
        isExiting ? 'opacity-0 scale-[1.015] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="agro-gate-title"
    >
      {/* Keep pitch-black background with softly dimmed farm glow */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[#050507]/80">
        <img
          src={AGRO_ASSETS.heroTractor}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-30 blur-[3px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050507]/70 via-[#050507]/60 to-[#050507]/90" />
      </div>

      {/* Main Dark Agro Frosted Glass Card */}
      <div className="relative z-10 w-full max-w-[1060px] max-h-[calc(100svh-2rem)] overflow-y-auto rounded-[28px] agro-glass-sheet animate-modal-rise">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left brand panel */}
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-white/10">
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#84CC16] text-[#050805]">
                  <Sprout className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-display text-[20px] font-bold uppercase tracking-[0.04em] text-white whitespace-nowrap">
                  ZeeBroad Agro
                </span>
              </div>
              <span className="text-[12px] font-medium text-[#A3E635] whitespace-nowrap">
                Investor Hub
              </span>
            </div>

            <div className="space-y-5">
              <div className="overflow-hidden rounded-2xl border border-white/12 aspect-[16/9] bg-black">
                <img
                  src={AGRO_ASSETS.heroTractor}
                  alt="ZeeBroad Agro green tractor in golden sunrise farmland with fresh produce"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="space-y-2">
                <h1
                  id="agro-gate-title"
                  className="font-display text-[clamp(2.2rem,3.6vw,3.1rem)] font-bold uppercase tracking-[0.015em] leading-[0.95]"
                >
                  <span className="agro-brand-gradient block">ZEEBROAD</span>
                  <span className="agro-gold-gradient block">AGRIBUSINESS HUB</span>
                </h1>
                <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#D9F99D]">
                  Where innovation integrates food surplus
                </p>
                <p className="text-[14px] leading-[1.6] text-[#CBD5E1] pt-1">
                  Enter your name, email address, and password to explore agricultural investment
                  plans, interactive return calculators, and virtual farm video tours.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10">
              {HUB_METRICS.map((metric) => (
                <div key={metric.label} className="space-y-0.5">
                  <p className="font-display text-[22px] font-bold text-[#A3E635] leading-none tabular-nums">
                    {metric.value}
                  </p>
                  <p className="text-[11px] text-[#9CA3AF] leading-snug pt-0.5">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right sign-in glass panel */}
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-[#060906]/55">
            <div className="space-y-1.5 mb-7">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#A3E635]">
                Member Access
              </p>
              <h2 className="font-display text-[30px] font-bold uppercase tracking-[0.02em] text-white leading-none">
                Enter Investor Hub
              </h2>
              <p className="text-[14px] leading-[1.55] text-[#9CA3AF]">
                Fill in your name, email address, and password to open the main ZeeBroad Agro
                investment page.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="agro-gate-name"
                  className="flex items-center justify-between text-[13px] font-medium text-[#E2E8F0]"
                >
                  <span>Full Name</span>
                  {isNameValid && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#A3E635]">
                      <Check className="h-3 w-3" aria-hidden="true" /> Ready
                    </span>
                  )}
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A3E635]/80"
                    aria-hidden="true"
                  />
                  <input
                    id="agro-gate-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter your full name"
                    className="w-full h-11 pl-10 pr-4 rounded-xl text-[14px] placeholder:text-[#6B7280] agro-glass-input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="agro-gate-email"
                  className="flex items-center justify-between text-[13px] font-medium text-[#E2E8F0]"
                >
                  <span>Email Address</span>
                  {isEmailValid && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#A3E635]">
                      <Check className="h-3 w-3" aria-hidden="true" /> Ready
                    </span>
                  )}
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A3E635]/80"
                    aria-hidden="true"
                  />
                  <input
                    id="agro-gate-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="you@example.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl text-[14px] placeholder:text-[#6B7280] agro-glass-input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="agro-gate-password"
                  className="flex items-center justify-between text-[13px] font-medium text-[#E2E8F0]"
                >
                  <span>Password</span>
                  {isPasswordValid && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#A3E635]">
                      <Check className="h-3 w-3" aria-hidden="true" /> Ready
                    </span>
                  )}
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A3E635]/80"
                    aria-hidden="true"
                  />
                  <input
                    id="agro-gate-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter password (min. 4 characters)"
                    className="w-full h-11 pl-10 pr-11 rounded-xl text-[14px] placeholder:text-[#6B7280] agro-glass-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <fieldset className="space-y-2 pt-1">
                <legend className="text-[13px] font-medium text-[#E2E8F0]">Investor Account</legend>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10">
                  {INVESTOR_TYPES.map((type) => {
                    const active = investorType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setInvestorType(type)}
                        aria-pressed={active}
                        className={`min-h-[38px] px-2 py-2 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#84CC16] text-[#050805]'
                            : 'text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {error && (
                <p
                  role="alert"
                  className="text-[13px] font-medium text-[#FECACA] bg-red-500/12 border border-red-400/30 rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-2 w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#84CC16] px-6 py-3 text-[14px] font-semibold text-[#050805] shadow-[0_14px_28px_-12px_rgba(132,204,22,0.45)] hover:bg-[#A3E635] active:scale-[0.99] transition-all cursor-pointer"
              >
                Enter Main Page
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="pt-1.5 text-[12px] text-[#9CA3AF] text-center">
                Passwords are never saved on this device · Simulated investment workspace.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

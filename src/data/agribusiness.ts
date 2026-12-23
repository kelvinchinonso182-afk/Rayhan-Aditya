export type CurrencyCode = 'NGN' | 'USD';

export type PlanFilter = 'All' | 'Short Cycle' | 'High Yield' | 'Long-Term';

export interface InvestorProfile {
  name: string;
  email: string;
  investorType: string;
  joinedAt: string;
}

export interface InvestmentPlan {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  category: Exclude<PlanFilter, 'All'>;
  durationMonths: number;
  roiPercent: number;
  minAmountNGN: number;
  unitPriceNGN: number;
  payoutSchedule: string;
  riskLevel: 'Low' | 'Moderate' | 'Growth';
  slotsRemaining: number;
  totalSlots: number;
  image: string;
  imageAlt: string;
  description: string;
  highlights: string[];
  linkedVideoId: string;
}

export interface FarmVideoChapter {
  timeSec: number;
  label: string;
  caption: string;
  image: string;
  motion: 'pan' | 'zoom';
}

export interface FarmVideoTour {
  id: string;
  title: string;
  location: string;
  durationSec: number;
  durationLabel: string;
  category: string;
  thumbnail: string;
  summary: string;
  linkedPlanId: string;
  chapters: FarmVideoChapter[];
}

export interface PortfolioHolding {
  id: string;
  planId: string;
  planTitle: string;
  amountNGN: number;
  units: number;
  roiPercent: number;
  durationMonths: number;
  paymentMethod: string;
  status: 'Active' | 'Matured';
  createdAt: string;
}

export interface AdvisoryRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  createdAt: string;
}

export const INVESTOR_STORAGE_KEY = 'zeebroad_investor_profile_v1';
export const HOLDINGS_STORAGE_KEY = 'zeebroad_portfolio_holdings_v1';
export const SAVED_VIDEOS_STORAGE_KEY = 'zeebroad_saved_videos_v1';
export const ADVISORY_STORAGE_KEY = 'zeebroad_advisory_requests_v1';

// Approximate illustrative FX conversion rate for dual-currency display
export const NGN_PER_USD = 1550;

export const AGRO_ASSETS = {
  heroTractor: '/src/assets/images/zeebroad_hero_tractor_1797964181882.jpg',
  cowsPasture: '/src/assets/images/farm_cows_pasture_1797964660342.jpg',
  cowsBarn: '/src/assets/images/farm_cows_barn_1797964662189.jpg',
  farmersPlanting: '/src/assets/images/farm_farmers_planting_1797964661392.jpg',
  irrigation: '/src/assets/images/farm_irrigation_sprinklers_1797964662973.jpg',
  greenhouse: '/src/assets/images/farm_greenhouse_video_1797964181875.jpg',
  hydroponics: '/src/assets/images/farm_hydroponics_video_1797964181629.jpg',
  nursery: '/src/assets/images/farm_seeds_nursery_1797964182383.jpg',
  harvest: '/src/assets/images/farm_food_harvest_1797964182994.jpg',
  aerial: '/src/assets/images/farm_aerial_estate_1797964183570.jpg',
} as const;

export const HERO_REEL_SCENES = [
  {
    id: 'tractor',
    label: 'Sunrise Tractor & Harvest',
    detail: 'Mechanized Osogbo Estate',
    image: AGRO_ASSETS.heroTractor,
    videoId: 'harvest-operations',
  },
  {
    id: 'cows',
    label: 'Cows Grazing at Dawn',
    detail: 'Open Pasture Livestock Wing',
    image: AGRO_ASSETS.cowsPasture,
    videoId: 'cows-and-farming',
  },
  {
    id: 'planting',
    label: 'Field Planting Team',
    detail: 'Active Irrigated Seedling Rows',
    image: AGRO_ASSETS.farmersPlanting,
    videoId: 'cows-and-farming',
  },
  {
    id: 'barn',
    label: 'Modern Dairy Barn Care',
    detail: 'Daily Fodder & Herd Inspection',
    image: AGRO_ASSETS.cowsBarn,
    videoId: 'cows-and-farming',
  },
  {
    id: 'irrigation',
    label: 'Precision Farm Irrigation',
    detail: 'Golden-Hour Sprinkler Sweep',
    image: AGRO_ASSETS.irrigation,
    videoId: 'cows-and-farming',
  },
] as const;

export const INVESTOR_TYPES = ['Individual', 'Cooperative', 'Institutional'] as const;

export const HUB_METRICS = [
  {value: '6', label: 'Commercial Sectors', detail: 'End-to-end agro operations'},
  {value: '1,420+', label: 'Active Farm Plots', detail: 'Osun & partner states'},
  {value: '₦280M+', label: 'Harvest Volume', detail: 'Illustrative cumulative output'},
  {value: '15–32%', label: 'Projected ROI', detail: 'Varying by crop cycle length'},
] as const;

export const INVESTMENT_PLANS: InvestmentPlan[] = [
  {
    id: 'food-production',
    index: '01',
    title: 'Food Production and Sales',
    shortTitle: 'Food Production',
    category: 'Short Cycle',
    durationMonths: 6,
    roiPercent: 18,
    minAmountNGN: 50000,
    unitPriceNGN: 25000,
    payoutSchedule: 'End of 6-month harvest',
    riskLevel: 'Low',
    slotsRemaining: 42,
    totalSlots: 120,
    image: AGRO_ASSETS.harvest,
    imageAlt: 'Fresh organic tomatoes, carrots, sweet corn, and leafy greens in wooden crates',
    description:
      'Fund direct cultivation, post-harvest grading, cold-chain packaging, and wholesale distribution of staple produce across regional food markets.',
    highlights: [
      'Direct off-take agreements with retail grocers',
      'Crop insurance cover for seasonal weather risks',
      'Monthly visual harvest & sales statements',
    ],
    linkedVideoId: 'harvest-operations',
  },
  {
    id: 'greenhouse-farming',
    index: '02',
    title: 'Greenhouse Construction and Farming',
    shortTitle: 'Greenhouse Farming',
    category: 'High Yield',
    durationMonths: 12,
    roiPercent: 24,
    minAmountNGN: 150000,
    unitPriceNGN: 50000,
    payoutSchedule: 'Quarterly yield share',
    riskLevel: 'Moderate',
    slotsRemaining: 19,
    totalSlots: 80,
    image: AGRO_ASSETS.greenhouse,
    imageAlt: 'Symmetrical commercial glasshouse rows filled with thriving bell peppers and tomatoes',
    description:
      'Co-own climate-controlled greenhouse bays growing year-round bell peppers, heirloom tomatoes, and high-value export herbs with drip irrigation.',
    highlights: [
      'Year-round protected cultivation (3+ harvests/yr)',
      'Automated drip irrigation & humidity regulation',
      'Dedicated agronomist video walk-throughs',
    ],
    linkedVideoId: 'greenhouse-tour',
  },
  {
    id: 'hydroponics-system',
    index: '03',
    title: 'Hydroponics System Farming',
    shortTitle: 'Hydroponics',
    category: 'High Yield',
    durationMonths: 9,
    roiPercent: 21,
    minAmountNGN: 100000,
    unitPriceNGN: 50000,
    payoutSchedule: 'Semi-annual payout',
    riskLevel: 'Moderate',
    slotsRemaining: 28,
    totalSlots: 60,
    image: AGRO_ASSETS.hydroponics,
    imageAlt: 'Vertical white hydroponic towers overflowing with crisp emerald lettuce and mist irrigation',
    description:
      'Back soil-free vertical hydroponic towers using 90% less water to deliver pesticide-free lettuce, basil, and specialty greens to hospitality buyers.',
    highlights: [
      '90% water efficiency with closed-loop nutrients',
      'Continuous 28-day leafy harvest rotations',
      'Premium restaurant & hotel supply contracts',
    ],
    linkedVideoId: 'hydroponics-tour',
  },
  {
    id: 'seed-production',
    index: '04',
    title: 'Seed Production and Sales',
    shortTitle: 'Seed Production',
    category: 'Short Cycle',
    durationMonths: 5,
    roiPercent: 15,
    minAmountNGN: 50000,
    unitPriceNGN: 25000,
    payoutSchedule: 'End of 5-month cycle',
    riskLevel: 'Low',
    slotsRemaining: 64,
    totalSlots: 150,
    image: AGRO_ASSETS.nursery,
    imageAlt: 'Young green crop seedlings sprouting in dark soil trays bathed in sunrise dew',
    description:
      'Invest in certified high-germination hybrid seedling trays and improved seed multiplication supplied to commercial farmers ahead of planting seasons.',
    highlights: [
      'Fastest turnaround across our agro portfolio',
      'Lab-tested germination & disease-resistance grading',
      'Pre-ordered wholesale nursery allocations',
    ],
    linkedVideoId: 'seed-nursery-tour',
  },
  {
    id: 'farmland-acquisition',
    index: '05',
    title: 'Farmland Acquisition, Set-up and Transition Planning',
    shortTitle: 'Farmland Acquisition',
    category: 'Long-Term',
    durationMonths: 18,
    roiPercent: 32,
    minAmountNGN: 500000,
    unitPriceNGN: 100000,
    payoutSchedule: 'Rental + land appreciation',
    riskLevel: 'Growth',
    slotsRemaining: 11,
    totalSlots: 40,
    image: AGRO_ASSETS.aerial,
    imageAlt: 'Golden hour aerial drone view of sprawling emerald farmland rows and greenhouses',
    description:
      'Secure surveyed, fertile agricultural acreage complete with land clearing, irrigation access roads, fencing, farm setup, and long-term lease planning.',
    highlights: [
      'Full land title documentation & soil survey',
      'Turnkey irrigation & farm infrastructure setup',
      'Dual upside from lease yields & appreciation',
    ],
    linkedVideoId: 'harvest-operations',
  },
  {
    id: 'agribusiness-advisory',
    index: '06',
    title: 'Agribusiness Training, Consultation and Advisory',
    shortTitle: 'Training & Advisory',
    category: 'Long-Term',
    durationMonths: 12,
    roiPercent: 19,
    minAmountNGN: 75000,
    unitPriceNGN: 25000,
    payoutSchedule: 'Quarterly revenue share',
    riskLevel: 'Low',
    slotsRemaining: 35,
    totalSlots: 100,
    image: AGRO_ASSETS.heroTractor,
    imageAlt: 'Modern green tractor on lush sunlit farmland with grazing cattle and vegetable crate',
    description:
      'Participate in our commercial training academy, mechanization leasing pool, and farm-setup consulting syndicate empowering new agro operators.',
    highlights: [
      'Cohorts in greenhouse, livestock & crop finance',
      'Tractor & equipment leasing revenue participation',
      'Includes free advisory session for investors',
    ],
    linkedVideoId: 'seed-nursery-tour',
  },
];

export const FARM_VIDEO_TOURS: FarmVideoTour[] = [
  {
    id: 'cows-and-farming',
    title: 'Cows Grazing & Live Farming Activities',
    location: 'Livestock Ranch & Main Crop Fields',
    durationSec: 195,
    durationLabel: '03:15',
    category: 'Cattle & Field Work',
    thumbnail: AGRO_ASSETS.cowsPasture,
    summary:
      'Watch healthy cattle grazing peacefully at sunrise, daily dairy barn feeding and care, farmers planting young seedlings, sweeping irrigation sprinklers, and tractor tillage in action.',
    linkedPlanId: 'food-production',
    chapters: [
      {
        timeSec: 0,
        label: 'Pasture Grazing',
        caption: '06:00 AM — Healthy Friesian and brown-and-white cows graze across misty emerald pastures.',
        image: AGRO_ASSETS.cowsPasture,
        motion: 'pan',
      },
      {
        timeSec: 40,
        label: 'Dairy Barn Care',
        caption: 'Herd specialists inspect fresh fodder intake inside the airy, shaded open-sided barn.',
        image: AGRO_ASSETS.cowsBarn,
        motion: 'zoom',
      },
      {
        timeSec: 82,
        label: 'Seedling Planting',
        caption: 'Field crews transplant lush seedlings along irrigated beds as the tractor tills nearby rows.',
        image: AGRO_ASSETS.farmersPlanting,
        motion: 'pan',
      },
      {
        timeSec: 122,
        label: 'Irrigation Sweep',
        caption: 'Overhead sprinklers mist golden-hour crops evenly across expansive farmland blocks.',
        image: AGRO_ASSETS.irrigation,
        motion: 'zoom',
      },
      {
        timeSec: 160,
        label: 'Tractor & Harvest',
        caption: 'Fresh produce crates load cleanly beside the morning tractor fleet for wholesale dispatch.',
        image: AGRO_ASSETS.heroTractor,
        motion: 'pan',
      },
    ],
  },
  {
    id: 'harvest-operations',
    title: 'Golden Sunrise Tractor & Estate Operations',
    location: 'Osogbo Main Estate, Osun State',
    durationSec: 165,
    durationLabel: '02:45',
    category: 'Field Operations',
    thumbnail: AGRO_ASSETS.heroTractor,
    summary:
      'Follow our morning mechanization crew from soil tilling and pasture inspection through fresh crate loading for same-day wholesale dispatch.',
    linkedPlanId: 'food-production',
    chapters: [
      {
        timeSec: 0,
        label: 'Sunrise Dispatch',
        caption: '06:15 AM — Mechanized tractors roll across our primary Osogbo acreage ahead of planting.',
        image: AGRO_ASSETS.heroTractor,
        motion: 'pan',
      },
      {
        timeSec: 55,
        label: 'Estate Overview',
        caption: 'Aerial sweep of irrigated emerald crop blocks, service roads, and central packhouses.',
        image: AGRO_ASSETS.aerial,
        motion: 'zoom',
      },
      {
        timeSec: 112,
        label: 'Market Crate Grading',
        caption: 'Fresh tomatoes, sweet corn, and carrots graded and boxed for retail surplus supply.',
        image: AGRO_ASSETS.harvest,
        motion: 'pan',
      },
    ],
  },
  {
    id: 'greenhouse-tour',
    title: 'Climate-Controlled Greenhouse Walkthrough',
    location: 'Smart Glasshouse Wing B',
    durationSec: 198,
    durationLabel: '03:18',
    category: 'Greenhouse',
    thumbnail: AGRO_ASSETS.greenhouse,
    summary:
      'Step inside our precision glasshouse where drip fertigation and sunlight diffusers produce sweet peppers and tomatoes twelve months a year.',
    linkedPlanId: 'greenhouse-farming',
    chapters: [
      {
        timeSec: 0,
        label: 'Glasshouse Aisle',
        caption: 'Natural morning sunbeams filter evenly across symmetrical high-trellis pepper rows.',
        image: AGRO_ASSETS.greenhouse,
        motion: 'zoom',
      },
      {
        timeSec: 68,
        label: 'Harvest Quality Check',
        caption: 'Agronomists log Brix sweetness and moisture metrics before packing morning crates.',
        image: AGRO_ASSETS.harvest,
        motion: 'pan',
      },
      {
        timeSec: 138,
        label: 'Nursery Replenishment',
        caption: 'Next-cycle seedlings prepare in controlled trays for uninterrupted crop rotation.',
        image: AGRO_ASSETS.nursery,
        motion: 'zoom',
      },
    ],
  },
  {
    id: 'hydroponics-tour',
    title: 'Vertical Hydroponics Harvest Flow',
    location: 'Clean-Water Hydro Lab',
    durationSec: 132,
    durationLabel: '02:12',
    category: 'Hydroponics',
    thumbnail: AGRO_ASSETS.hydroponics,
    summary:
      'See how closed-loop nutrient mist keeps crisp leafy greens hydrated year-round using a fraction of traditional irrigation water.',
    linkedPlanId: 'hydroponics-system',
    chapters: [
      {
        timeSec: 0,
        label: 'Vertical Towers',
        caption: 'High-density white growing towers multiply yield per square meter with zero soil.',
        image: AGRO_ASSETS.hydroponics,
        motion: 'pan',
      },
      {
        timeSec: 46,
        label: 'Seedling Starts',
        caption: 'Clean root plugs germinate in sterile trays before transferring to main mist channels.',
        image: AGRO_ASSETS.nursery,
        motion: 'zoom',
      },
      {
        timeSec: 90,
        label: 'Distribution Crates',
        caption: 'Zero-pesticide greens move directly from chilled mist rooms to local restaurant kitchens.',
        image: AGRO_ASSETS.harvest,
        motion: 'pan',
      },
    ],
  },
  {
    id: 'seed-nursery-tour',
    title: 'Seed Multiplication & Aerial Land Tour',
    location: 'Research Nursery & Expansion Zone',
    durationSec: 220,
    durationLabel: '03:40',
    category: 'Seeds & Land',
    thumbnail: AGRO_ASSETS.nursery,
    summary:
      'Inspect hybrid seed trays sprouting under morning dew and preview newly surveyed farmland ready for turnkey setup and transition planning.',
    linkedPlanId: 'farmland-acquisition',
    chapters: [
      {
        timeSec: 0,
        label: 'Morning Dew Nursery',
        caption: 'Thousands of disease-resistant crop sprouts tested for peak field germination rates.',
        image: AGRO_ASSETS.nursery,
        motion: 'zoom',
      },
      {
        timeSec: 80,
        label: 'Expansion Acreage',
        caption: 'Newly surveyed plots awaiting drip infrastructure, fencing, and investor allocation.',
        image: AGRO_ASSETS.aerial,
        motion: 'pan',
      },
      {
        timeSec: 155,
        label: 'Machinery Support',
        caption: 'Shared fleet tractors ready to support transition farmers from day one.',
        image: AGRO_ASSETS.heroTractor,
        motion: 'zoom',
      },
    ],
  },
];

export const ZEEBROAD_CONTACT = {
  address: 'No 9, Badmus Strt, Besides Osun Mall, Fakunle Area, Osogbo, Osun State',
  phones: ['07060520031', '07054052288'],
  facebook: 'ZEEBROAD AGRO',
  instagram: 'ZEEBROADAGRO247',
  email: 'zeebroadagro@gmail.com',
} as const;

export function formatMoney(amountNGN: number, currency: CurrencyCode): string {
  if (currency === 'USD') {
    const usd = amountNGN / NGN_PER_USD;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: usd >= 100 ? 0 : 2,
    }).format(usd);
  }
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amountNGN);
}

export function formatDuration(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

import React, { useState } from 'react';
import {
  Armchair,
  ArrowRight,
  Bike,
  BookOpen,
  Check,
  LampDesk,
  Leaf,
  Package,
  Search,
  ShieldCheck,
  UtensilsCrossed,
  Wallet,
  WashingMachine,
} from 'lucide-react';
import { useMoveLoop } from '../context/MoveLoopContext';
import { HERO_IMAGE_PATH } from '../data/seedData';
import { NavPage, ProductCategory, RoomBundle } from '../types/moveloop';
import { calculateSavingsPercent, formatINR } from '../utils/economics';

interface HomePageProps {
  onNavigate: (page: NavPage) => void;
  onSearchToMarketplace: (query: string, category?: ProductCategory) => void;
  onReserveBundle: (bundle: RoomBundle) => void;
}

const FEATURED_CATEGORIES: Array<{
  name: ProductCategory;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { name: 'Furniture', subtitle: 'Desks, chairs, bookshelves & mattresses', icon: Armchair },
  { name: 'Electronics', subtitle: 'Study lamps, induction cooktops & kettles', icon: LampDesk },
  { name: 'Bicycles', subtitle: 'Campus commuter & geared cycles', icon: Bike },
  { name: 'Academic materials', subtitle: 'MBA textbooks, calculators & boards', icon: BookOpen },
  { name: 'Kitchen essentials', subtitle: 'Cookers, tiffins & stoneware sets', icon: UtensilsCrossed },
  { name: 'Daily living essentials', subtitle: 'Drying racks, mats & acoustic gear', icon: WashingMachine },
  { name: 'Storage and organisation', subtitle: 'Shoe racks & stackable crates', icon: Package },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Riya Chauhan',
    role: '1st Year MBA · Rajawala Road PG, Selaqui',
    quote:
      'Arrived in Dehradun with two suitcases and needed a desk, chair, and kettle immediately. Buying the Smart Room Kit saved ₹3,401 compared to new retail prices and avoided three separate deliveries.',
  },
  {
    name: 'Siddharth Verma',
    role: 'Graduating BBA · DBS Hostel Block B',
    quote:
      'Sold my bicycle, bookshelf, and study lamp to incoming juniors during final exam week instead of selling them for scrap rates before moving home.',
  },
  {
    name: 'Megha Rawat',
    role: '1st Year MBA · Selaqui Chowk Shared Flat',
    quote:
      'Campus enrollment verification made coordinating pickup near DBS Gate 2 straightforward and trustworthy without dealing with anonymous classifieds.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSearchToMarketplace,
  onReserveBundle,
}) => {
  const { state, isBundleAvailable } = useMoveLoop();
  const [heroQuery, setHeroQuery] = useState('');

  const availableCount = state.products.filter((p) => p.availability === 'Available').length;

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchToMarketplace(heroQuery);
  };

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium text-[#164B3E] tracking-wide">
              DBS Global University · Selaqui, Dehradun · Move Smart. Spend Less. Waste Less.
            </p>

            <h1
              className="font-display text-4xl sm:text-5xl font-bold text-[#122620] leading-[1.12] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Set Up Your Student Life for Less.
            </h1>

            <p className="text-base sm:text-lg text-[#3B5249] leading-relaxed max-w-xl">
              Buy affordable pre-owned essentials from your university community. MoveLoop connects
              graduating students moving out with incoming students moving into Selaqui PGs and
              hostels.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#5F746B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search study desk, kettle, bicycle, MBA books..."
                  aria-label="Search pre-owned student essentials"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#164B3E]/20 bg-white text-sm text-[#122620] placeholder:text-[#6B7F77]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-[#D7F28D] text-[#164B3E] font-semibold text-sm hover:bg-[#cae975] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Search Catalog
              </button>
            </form>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#164B3E] text-white font-semibold text-sm hover:bg-[#0F372D] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sell')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-[#164B3E]/20 text-[#164B3E] font-semibold text-sm hover:bg-[#DCE9DF]/50 transition-colors whitespace-nowrap cursor-pointer"
              >
                Sell Your Items
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-[#164B3E]/12 bg-[#DCE9DF]">
              <img
                src={HERO_IMAGE_PATH}
                alt="Sunlit student PG study room in Dehradun foothills with wooden desk and organized essentials"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F372D]/85 via-[#0F372D]/40 to-transparent p-6 text-white">
                <p className="text-xs text-[#D7F28D] font-medium">
                  Selaqui Campus Circular Network · {availableCount} items ready for pickup
                </p>
                <p className="font-display text-base font-semibold mt-0.5">
                  Save up to 55% on verified student furniture, electronics &amp; room kits
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column Value Strip below Hero Split */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#164B3E]/12 rounded-xl p-5">
            <p className="text-xs text-[#5F746B]">Average Setup Savings</p>
            <p className="font-display text-2xl font-bold text-[#164B3E] mt-1 tabular-nums">
              45% – 58%
            </p>
            <p className="text-xs text-[#3B5249] mt-1">Compared to new retail room setups</p>
          </div>
          <div className="bg-white border border-[#164B3E]/12 rounded-xl p-5">
            <p className="text-xs text-[#5F746B]">Starter Room Bundles</p>
            <p className="font-display text-2xl font-bold text-[#164B3E] mt-1 tabular-nums">
              From {formatINR(1499)}
            </p>
            <p className="text-xs text-[#3B5249] mt-1">3 curated kits ready for PG move-in</p>
          </div>
          <div className="bg-white border border-[#164B3E]/12 rounded-xl p-5">
            <p className="text-xs text-[#5F746B]">Campus Verification</p>
            <p className="font-display text-2xl font-bold text-[#164B3E] mt-1">
              DGU Cohort
            </p>
            <p className="text-xs text-[#3B5249] mt-1">Founder-reviewed demonstration profiles</p>
          </div>
          <div className="bg-white border border-[#164B3E]/12 rounded-xl p-5">
            <p className="text-xs text-[#5F746B]">Transparent Platform Fee</p>
            <p className="font-display text-2xl font-bold text-[#164B3E] mt-1 tabular-nums">
              8% Commission
            </p>
            <p className="text-xs text-[#3B5249] mt-1">Local Selaqui pickup &amp; coordinated handover</p>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#122620]">
              Shop by Essential Category
            </h2>
            <p className="text-sm text-[#3B5249] mt-1">
              Browse verified pre-owned student essentials across Selaqui PGs and university hostels.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="text-sm font-semibold text-[#164B3E] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            View full catalog <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURED_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = state.products.filter(
              (p) => p.category === cat.name && p.availability === 'Available',
            ).length;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => onSearchToMarketplace('', cat.name)}
                className="group text-left bg-white border border-[#164B3E]/12 rounded-xl p-5 hover:border-[#164B3E]/40 hover:-translate-y-0.5 transition-all duration-150 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-[#DCE9DF]/70 text-[#164B3E] flex items-center justify-center group-hover:bg-[#D7F28D] transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono text-[#5F746B] tabular-nums">
                    {count} available
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#122620]">
                  {cat.name}
                </h3>
                <p className="text-xs text-[#5F746B] mt-1 leading-relaxed">{cat.subtitle}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Room Setup Bundles */}
      <section className="bg-[#DCE9DF]/45 border-y border-[#164B3E]/10 py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#122620]">
                Ready-to-Move Room Setup Bundles
              </h2>
              <p className="text-sm text-[#3B5249] mt-1">
                One-click starter kits bundled for incoming first-year students settling into Selaqui.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('bundles')}
              className="text-sm font-semibold text-[#164B3E] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              Compare all bundles <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {state.bundles.map((bundle) => {
              const savingsPct = calculateSavingsPercent(
                bundle.illustrativeOriginalPrice,
                bundle.bundlePrice,
              );
              const availability = isBundleAvailable(bundle);
              return (
                <div
                  key={bundle.id}
                  className="bg-white border border-[#164B3E]/12 rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-[#EEF3ED] overflow-hidden">
                      <img
                        src={bundle.imageUrl}
                        alt={bundle.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <p className="text-xs text-[#5F746B]">
                        {bundle.subtitle} · {availability.available ? 'Available' : 'Reserved'}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#122620]">
                        {bundle.name}
                      </h3>
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-display text-2xl font-bold text-[#164B3E] tabular-nums">
                          {formatINR(bundle.bundlePrice)}
                        </span>
                        <span className="text-sm text-[#5F746B] line-through tabular-nums">
                          {formatINR(bundle.illustrativeOriginalPrice)}
                        </span>
                        <span className="text-xs font-semibold text-[#164B3E] bg-[#D7F28D] px-2 py-0.5 rounded tabular-nums">
                          Save {savingsPct}%
                        </span>
                      </div>
                      <ul className="space-y-1.5 pt-2 text-xs text-[#3B5249]">
                        {bundle.includedItems.slice(0, 4).map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#164B3E] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('bundles')}
                      className="px-4 py-2.5 rounded-lg border border-[#164B3E]/20 text-xs font-semibold text-[#164B3E] hover:bg-[#DCE9DF]/40 cursor-pointer"
                    >
                      Inspect Kit
                    </button>
                    <button
                      type="button"
                      disabled={!availability.available}
                      onClick={() => onReserveBundle(bundle)}
                      className={`flex-1 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                        availability.available
                          ? 'bg-[#164B3E] text-white hover:bg-[#0F372D] cursor-pointer'
                          : 'bg-[#DCE9DF] text-[#5F746B] cursor-not-allowed'
                      }`}
                    >
                      {availability.available ? 'Reserve Bundle' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How MoveLoop Works */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#122620]">
            How MoveLoop Works
          </h2>
          <p className="text-sm text-[#3B5249] mt-1.5">
            A structured campus workflow built to keep handovers reliable and setup costs predictable.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-3">
            <p className="font-mono text-xs font-semibold text-[#164B3E]">01. Campus Registration</p>
            <h3 className="font-display text-lg font-semibold text-[#122620]">
              Verify Your Student Profile
            </h3>
            <p className="text-sm text-[#3B5249] leading-relaxed">
              Register with your DBS Global University details and Selaqui accommodation type. Approved
              students unlock buying and selling across the campus catalog.
            </p>
          </div>
          <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-3">
            <p className="font-mono text-xs font-semibold text-[#164B3E]">02. Reserve or List</p>
            <h3 className="font-display text-lg font-semibold text-[#122620]">
              Lock Essentials or Room Kits
            </h3>
            <p className="text-sm text-[#3B5249] leading-relaxed">
              Filter by budget and condition, or choose a ready-to-move bundle. Each reservation locks
              inventory immediately to prevent double-booking.
            </p>
          </div>
          <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-3">
            <p className="font-mono text-xs font-semibold text-[#164B3E]">03. Local Handover</p>
            <h3 className="font-display text-lg font-semibold text-[#122620]">
              Pick Up in Selaqui &amp; Rate
            </h3>
            <p className="text-sm text-[#3B5249] leading-relaxed">
              Coordinate self-pickup or local Selaqui delivery on your chosen date, settle directly at
              handover, and share quality feedback.
            </p>
          </div>
        </div>
      </section>

      {/* Sustainability & Affordability + Illustrative Demo Testimonials */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-[#164B3E] text-white rounded-2xl p-8 space-y-6">
            <h2 className="font-display text-2xl font-bold leading-snug">
              Built for Student Affordability &amp; Zero Campus Waste
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3.5">
                <Wallet className="w-5 h-5 text-[#D7F28D] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-sm font-semibold">Lower Move-In Spend</h3>
                  <p className="text-xs text-[#DCE9DF] mt-1 leading-relaxed">
                    Outstation MBA students save ₹3,000–₹6,000 in their first week by sourcing
                    verified pre-owned furniture and appliances locally.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Leaf className="w-5 h-5 text-[#D7F28D] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-sm font-semibold">Circular Campus Reuse</h3>
                  <p className="text-xs text-[#DCE9DF] mt-1 leading-relaxed">
                    Extends the useful lifecycle of desks, mattresses, bicycles, and cookware across
                    consecutive graduating batches in Selaqui.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <ShieldCheck className="w-5 h-5 text-[#D7F28D] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-sm font-semibold">Trusted Local Handovers</h3>
                  <p className="text-xs text-[#DCE9DF] mt-1 leading-relaxed">
                    Replaces scattered WhatsApp groups and unreliable city classifieds with
                    enrollment-linked listings and structured order tracking.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-[#122620]">
                Student Stories
              </h2>
              <span className="text-xs font-medium text-[#5F746B]">
                Illustrative Demo Content (Fictional Academic Scenarios)
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {DEMO_TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className="bg-white border border-[#164B3E]/12 rounded-xl p-5 space-y-2"
                >
                  <p className="text-sm text-[#2A4038] leading-relaxed">“{t.quote}”</p>
                  <p className="text-xs font-medium text-[#164B3E]">
                    {t.name} · <span className="text-[#5F746B] font-normal">{t.role}</span> ·{' '}
                    <span className="text-[#5F746B] font-normal">Illustrative Demo</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

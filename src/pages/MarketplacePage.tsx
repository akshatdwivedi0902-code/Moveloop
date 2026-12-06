import React, { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { useMoveLoop } from '../context/MoveLoopContext';
import {
  Product,
  ProductAvailability,
  ProductCategory,
  ProductCondition,
} from '../types/moveloop';
import { calculateSavingsPercent, formatINR } from '../utils/economics';
import { ProductVisual } from '../components/ProductVisual';

interface MarketplacePageProps {
  initialSearch?: string;
  initialCategory?: ProductCategory | 'All';
  onViewProduct: (product: Product) => void;
  onReserveProduct: (product: Product) => void;
}

const CATEGORIES: Array<ProductCategory | 'All'> = [
  'All',
  'Furniture',
  'Electronics',
  'Academic materials',
  'Kitchen essentials',
  'Bicycles',
  'Daily living essentials',
  'Storage and organisation',
];

const CONDITIONS: Array<ProductCondition | 'All'> = [
  'All',
  'Like New',
  'Gently Used',
  'Good',
  'Fair',
];

const AVAILABILITIES: Array<ProductAvailability | 'All'> = [
  'All',
  'Available',
  'Reserved',
  'Sold',
];

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'savings_desc';

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  initialSearch = '',
  initialCategory = 'All',
  onViewProduct,
  onReserveProduct,
}) => {
  const { state, activeStudent } = useMoveLoop();
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<ProductCategory | 'All'>(initialCategory);
  const [condition, setCondition] = useState<ProductCondition | 'All'>('All');
  const [availability, setAvailability] = useState<ProductAvailability | 'All'>('All');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== 'All' ||
    condition !== 'All' ||
    availability !== 'All' ||
    Boolean(minBudget) ||
    Boolean(maxBudget) ||
    sortBy !== 'featured';

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const min = minBudget ? Number(minBudget) : null;
    const max = maxBudget ? Number(maxBudget) : null;

    const list = state.products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (condition !== 'All' && p.condition !== condition) return false;
      if (availability !== 'All' && p.availability !== availability) return false;
      if (min !== null && !Number.isNaN(min) && p.resalePrice < min) return false;
      if (max !== null && !Number.isNaN(max) && p.resalePrice > max) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${p.category} ${p.sellerName} ${p.pickupLocation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.resalePrice - b.resalePrice);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.resalePrice - a.resalePrice);
    }
    if (sortBy === 'savings_desc') {
      return [...list].sort(
        (a, b) =>
          calculateSavingsPercent(b.originalPrice, b.resalePrice) -
          calculateSavingsPercent(a.originalPrice, a.resalePrice),
      );
    }
    return list;
  }, [state.products, search, category, condition, availability, minBudget, maxBudget, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setCondition('All');
    setAvailability('All');
    setMinBudget('');
    setMaxBudget('');
    setSortBy('featured');
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#122620]">
            Campus Marketplace
          </h1>
          <p className="text-sm text-[#3B5249] mt-1">
            Pre-owned furniture, electronics, bicycles, and study essentials in Selaqui, Dehradun.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#164B3E]/20 bg-white text-xs font-semibold text-[#164B3E] hover:bg-[#DCE9DF]/40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          ) : null}
          <p className="text-sm text-[#3B5249] tabular-nums">
            Showing <strong>{filteredProducts.length}</strong> of {state.products.length} listings
          </p>
        </div>
      </div>

      {activeStudent && activeStudent.verificationStatus !== 'Approved' ? (
        <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 text-xs text-amber-950">
          Active profile <strong>{activeStudent.fullName}</strong> is{' '}
          <strong>{activeStudent.verificationStatus}</strong>. You can browse all listings, and
          approve your profile in <strong>Founder Dashboard</strong> or switch to an Approved profile
          in <strong>Student Profile</strong> to place reservations.
        </div>
      ) : null}

      {/* Category segmented filter bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              category === cat
                ? 'bg-[#164B3E] text-white'
                : 'bg-white border border-[#164B3E]/15 text-[#3B5249] hover:border-[#164B3E]/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search, Budget, Condition, Availability & Sort Controls */}
      <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="mkt-search" className="block text-xs font-medium text-[#5F746B] mb-1">
            Search Products or Locations
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#5F746B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="mkt-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Desk, kettle, Selaqui..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="mkt-min" className="block text-xs font-medium text-[#5F746B] mb-1">
            Min Budget (₹)
          </label>
          <input
            id="mkt-min"
            type="number"
            min="0"
            value={minBudget}
            onChange={(e) => setMinBudget(e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620] tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="mkt-max" className="block text-xs font-medium text-[#5F746B] mb-1">
            Max Budget (₹)
          </label>
          <input
            id="mkt-max"
            type="number"
            min="0"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="10000"
            className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620] tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="mkt-cond" className="block text-xs font-medium text-[#5F746B] mb-1">
            Condition
          </label>
          <select
            id="mkt-cond"
            value={condition}
            onChange={(e) => setCondition(e.target.value as ProductCondition | 'All')}
            className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620] bg-white"
          >
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Conditions' : c}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="mkt-avail" className="block text-xs font-medium text-[#5F746B] mb-1">
              Status
            </label>
            <select
              id="mkt-avail"
              value={availability}
              onChange={(e) => setAvailability(e.target.value as ProductAvailability | 'All')}
              className="w-full px-2.5 py-2 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620] bg-white"
            >
              {AVAILABILITIES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mkt-sort" className="block text-xs font-medium text-[#5F746B] mb-1">
              Sort
            </label>
            <select
              id="mkt-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-2.5 py-2 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620] bg-white"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="savings_desc">Highest Savings</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-12 text-center space-y-4">
          <p className="font-display text-lg font-semibold text-[#122620]">
            No items match your current filters
          </p>
          <p className="text-sm text-[#5F746B] max-w-md mx-auto">
            Try widening your budget range or clearing category filters to see all available
            campus listings.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#164B3E] text-white text-sm font-semibold hover:bg-[#0F372D] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const savingsPct = calculateSavingsPercent(product.originalPrice, product.resalePrice);
            const isAvailable = product.availability === 'Available';
            return (
              <article
                key={product.id}
                className="group bg-white border border-[#164B3E]/12 rounded-2xl overflow-hidden flex flex-col justify-between hover:-translate-y-0.5 hover:border-[#164B3E]/30 transition-all duration-150"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#EEF3ED]">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      visualKey={product.visualKey}
                      category={product.category}
                      alt={product.name}
                      className="w-full h-full"
                    />
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5F746B]">
                      <span className="truncate">
                        {product.category} · {product.condition}
                      </span>
                      <span
                        className={`font-semibold shrink-0 ${
                          product.availability === 'Available'
                            ? 'text-[#164B3E]'
                            : product.availability === 'Reserved'
                              ? 'text-amber-700'
                              : 'text-[#6B7F77]'
                        }`}
                      >
                        {product.availability}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-semibold text-[#122620] leading-snug line-clamp-2 min-h-[2.75rem]">
                      {product.name}
                    </h2>

                    <div className="flex items-baseline justify-between gap-2 pt-1">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-xl font-bold text-[#164B3E] tabular-nums">
                          {formatINR(product.resalePrice)}
                        </span>
                        <span className="text-xs text-[#5F746B] line-through tabular-nums">
                          {formatINR(product.originalPrice)}
                        </span>
                      </div>
                      {savingsPct > 0 ? (
                        <span className="text-xs font-semibold text-[#164B3E] bg-[#D7F28D] px-2 py-0.5 rounded tabular-nums">
                          Save {savingsPct}%
                        </span>
                      ) : null}
                    </div>

                    <p className="text-xs text-[#3B5249] truncate">
                      Seller: {product.sellerName} · {product.pickupLocation}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center gap-2.5 border-t border-[#164B3E]/8">
                  <button
                    type="button"
                    onClick={() => onViewProduct(product)}
                    className="px-3.5 py-2 rounded-lg border border-[#164B3E]/20 text-xs font-semibold text-[#164B3E] hover:bg-[#DCE9DF]/40 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => onReserveProduct(product)}
                    className={`flex-1 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      isAvailable
                        ? 'bg-[#164B3E] text-white hover:bg-[#0F372D] cursor-pointer'
                        : 'bg-[#DCE9DF] text-[#5F746B] cursor-not-allowed'
                    }`}
                  >
                    {isAvailable ? 'Reserve Now' : product.availability}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

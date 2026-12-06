import React from 'react';
import { Check, Lock, MapPin, PackageCheck } from 'lucide-react';
import { useMoveLoop } from '../context/MoveLoopContext';
import { RoomBundle } from '../types/moveloop';
import { calculateSavingsPercent, formatINR } from '../utils/economics';

interface RoomBundlesPageProps {
  onReserveBundle: (bundle: RoomBundle) => void;
}

export const RoomBundlesPage: React.FC<RoomBundlesPageProps> = ({ onReserveBundle }) => {
  const { state, activeStudent, isBundleAvailable } = useMoveLoop();

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-3xl space-y-2">
        <p className="text-xs font-semibold text-[#164B3E]">
          Curated Accommodation Packages · Selaqui, Dehradun
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#122620]">
          Ready-to-Move Room Setup Bundles
        </h1>
        <p className="text-sm sm:text-base text-[#3B5249] leading-relaxed">
          Skip buying items one by one. Each MoveLoop bundle combines verified campus inventory into
          an affordable starter package—and automatically locks linked items so the same inventory
          cannot be reserved twice.
        </p>
      </div>

      {activeStudent && activeStudent.verificationStatus !== 'Approved' ? (
        <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-3 text-xs text-amber-950">
          Active profile <strong>{activeStudent.fullName}</strong> is{' '}
          <strong>{activeStudent.verificationStatus}</strong>. Only Approved profiles can reserve
          bundles—switch profiles in <strong>Student Profile</strong> or approve in{' '}
          <strong>Founder Dashboard</strong>.
        </div>
      ) : null}

      <div className="space-y-8">
        {state.bundles.map((bundle) => {
          const savingsPct = calculateSavingsPercent(
            bundle.illustrativeOriginalPrice,
            bundle.bundlePrice,
          );
          const savingsINR = bundle.illustrativeOriginalPrice - bundle.bundlePrice;
          const availability = isBundleAvailable(bundle);

          const linkedProducts = bundle.linkedProductIds
            .map((id) => state.products.find((p) => p.id === id))
            .filter(Boolean);

          return (
            <section
              key={bundle.id}
              className="bg-white border border-[#164B3E]/12 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div className="lg:col-span-5 bg-[#EEF3ED] min-h-[260px]">
                <img
                  src={bundle.imageUrl}
                  alt={bundle.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[#5F746B] font-medium">
                      {bundle.subtitle} · {bundle.targetAudience}
                    </span>
                    <span
                      className={`font-semibold ${
                        availability.available ? 'text-[#164B3E]' : 'text-amber-700'
                      }`}
                    >
                      {availability.available ? 'Available for Reservation' : 'Inventory Locked'}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-[#122620]">
                    {bundle.name}
                  </h2>

                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-3xl font-bold text-[#164B3E] tabular-nums">
                      {formatINR(bundle.bundlePrice)}
                    </span>
                    <span className="text-sm text-[#5F746B] line-through tabular-nums">
                      Illustrative Retail: {formatINR(bundle.illustrativeOriginalPrice)}
                    </span>
                    <span className="text-xs font-semibold text-[#164B3E] bg-[#D7F28D] px-2.5 py-1 rounded tabular-nums">
                      Save {formatINR(savingsINR)} ({savingsPct}% off)
                    </span>
                  </div>

                  <p className="text-sm text-[#3B5249] leading-relaxed">{bundle.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#164B3E]/10">
                    <div>
                      <h3 className="font-display text-xs font-semibold text-[#122620] mb-2">
                        What’s Included
                      </h3>
                      <ul className="space-y-1.5 text-sm text-[#2A4038]">
                        {bundle.includedItems.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-[#164B3E] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="font-display text-xs font-semibold text-[#122620] mb-2">
                        Linked Inventory Lock Status
                      </h3>
                      <ul className="space-y-1.5 text-xs text-[#3B5249]">
                        {linkedProducts.map((lp) =>
                          lp ? (
                            <li key={lp.id} className="flex items-center justify-between gap-2">
                              <span className="truncate">{lp.name}</span>
                              <span
                                className={`font-mono shrink-0 ${
                                  lp.availability === 'Available'
                                    ? 'text-[#164B3E]'
                                    : 'text-amber-700 font-semibold'
                                }`}
                              >
                                {lp.availability}
                              </span>
                            </li>
                          ) : null,
                        )}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#164B3E]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-[#5F746B]">
                    <MapPin className="w-4 h-4 text-[#164B3E] shrink-0" />
                    <span>Pickup / Coordination: {bundle.pickupLocation}</span>
                  </div>

                  {availability.available ? (
                    <button
                      type="button"
                      onClick={() => onReserveBundle(bundle)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#164B3E] text-white text-sm font-semibold hover:bg-[#0F372D] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <PackageCheck className="w-4 h-4" />
                      Reserve {bundle.name}
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DCE9DF]/70 text-xs font-medium text-[#3B5249]">
                      <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>{availability.reason}</span>
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

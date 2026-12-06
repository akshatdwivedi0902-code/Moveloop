import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useMoveLoop } from '../context/MoveLoopContext';
import { NavPage } from '../types/moveloop';
import { MoveLoopLogo } from './MoveLoopLogo';

interface NavbarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
}

const PRIMARY_NAV_ITEMS: Array<{ id: NavPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'bundles', label: 'Room Bundles' },
  { id: 'sell', label: 'Sell an Item' },
  { id: 'orders', label: 'My Orders' },
  { id: 'about', label: 'About MoveLoop' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const { activeStudent, state } = useMoveLoop();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingOrdersCount = state.orders.filter(
    (o) => o.status === 'Reserved' || o.status === 'Confirmed' || o.status === 'Ready for Handover',
  ).length;

  const handleNav = (page: NavPage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <div className="bg-[#164B3E] text-[#DCE9DF] text-xs py-1.5 px-4 text-center">
        <span>
          Browser-Based Academic Prototype · DBS Global University MBA Venture (Selaqui, Dehradun) · Simulated Demo Data
        </span>
      </div>

      <header className="sticky top-0 z-40 bg-[#F6F7F1]/95 backdrop-blur-sm border-b border-[#164B3E]/12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark only */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="MoveLoop Home"
          >
            <MoveLoopLogo size={32} />
            <span className="font-display text-lg font-bold tracking-tight text-[#164B3E] whitespace-nowrap">
              MoveLoop
            </span>
          </button>

          {/* Zone 2: Single-line navigation links */}
          <nav className="hidden xl:flex items-center gap-5" aria-label="Primary Navigation">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'text-[#164B3E] font-semibold'
                      : 'text-[#3B5249] hover:text-[#164B3E]'
                  }`}
                >
                  {item.label}
                  {item.id === 'orders' && pendingOrdersCount > 0 ? (
                    <span className="ml-1 text-[11px] font-mono tabular-nums text-[#164B3E]/80">
                      ({pendingOrdersCount})
                    </span>
                  ) : null}
                  {active ? (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#164B3E] rounded-full" />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Student Profile & Founder Dashboard actions */}
          <div className="hidden xl:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors duration-150 cursor-pointer ${
                currentPage === 'profile'
                  ? 'bg-[#DCE9DF] border-[#164B3E]/30 text-[#164B3E] font-semibold'
                  : 'bg-white border-[#164B3E]/15 text-[#164B3E] hover:bg-[#DCE9DF]/50'
              }`}
            >
              Student Profile
              {activeStudent ? ` · ${activeStudent.fullName.split(' ')[0]}` : ''}
            </button>
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className={`px-4 py-2 rounded-lg text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                currentPage === 'dashboard'
                  ? 'bg-[#0F372D] text-[#D7F28D]'
                  : 'bg-[#164B3E] text-white hover:bg-[#0F372D]'
              }`}
            >
              Founder Dashboard
            </button>
          </div>

          {/* Mobile/Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#164B3E]/15 bg-white text-[#164B3E] hover:bg-[#DCE9DF]/50 transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile/Tablet Drawer */}
        {mobileOpen ? (
          <div className="xl:hidden border-t border-[#164B3E]/12 bg-[#F6F7F1] px-4 py-4 space-y-3">
            {activeStudent ? (
              <div className="px-3.5 py-2.5 rounded-xl bg-white border border-[#164B3E]/12 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="text-[#5F746B]">Active Demo Profile</p>
                  <p className="font-semibold text-[#122620] truncate">{activeStudent.fullName}</p>
                </div>
                <span
                  className={`font-semibold shrink-0 ${
                    activeStudent.verificationStatus === 'Approved'
                      ? 'text-[#164B3E]'
                      : activeStudent.verificationStatus === 'Pending'
                        ? 'text-amber-700'
                        : 'text-red-700'
                  }`}
                >
                  {activeStudent.verificationStatus}
                </span>
              </div>
            ) : null}
            <div className="flex flex-col gap-1.5">
              {[
                ...PRIMARY_NAV_ITEMS,
                { id: 'profile' as NavPage, label: 'Student Profile' },
                { id: 'dashboard' as NavPage, label: 'Founder Dashboard' },
              ].map((item) => {
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#164B3E] text-white'
                        : 'text-[#122620] hover:bg-[#DCE9DF]/60'
                    }`}
                  >
                    {item.label}
                    {item.id === 'orders' && pendingOrdersCount > 0
                      ? ` (${pendingOrdersCount})`
                      : ''}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
};

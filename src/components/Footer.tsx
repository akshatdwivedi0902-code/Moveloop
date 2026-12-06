import React from 'react';
import { NavPage } from '../types/moveloop';
import { MoveLoopLogo } from './MoveLoopLogo';

interface FooterProps {
  onNavigate: (page: NavPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const go = (page: NavPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#164B3E] text-[#DCE9DF] mt-20 border-t border-[#164B3E]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <MoveLoopLogo size={36} dark />
              <div>
                <p className="font-display text-lg font-bold text-white">MoveLoop</p>
                <p className="text-xs text-[#D7F28D]">Move Smart. Spend Less. Waste Less.</p>
              </div>
            </div>
            <p className="text-sm text-[#DCE9DF]/90 leading-relaxed max-w-md">
              MoveLoop – The Student Circular Economy Marketplace connecting graduating and
              incoming students at DBS Global University in Selaqui, Dehradun, Uttarakhand.
            </p>
            <p className="text-xs text-[#DCE9DF]/75">
              MBA Entrepreneurship &amp; Innovation Venture Prototype · Browser LocalStorage Demo
              (No live multi-user backend or real payment processing).
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display text-sm font-semibold text-white">Marketplace</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => go('marketplace')}
                  className="hover:text-[#D7F28D] transition-colors cursor-pointer"
                >
                  Browse All Items
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('bundles')}
                  className="hover:text-[#D7F28D] transition-colors cursor-pointer"
                >
                  Ready-to-Move Room Bundles
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('sell')}
                  className="hover:text-[#D7F28D] transition-colors cursor-pointer"
                >
                  Sell an Item
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('orders')}
                  className="hover:text-[#D7F28D] transition-colors cursor-pointer"
                >
                  My Orders &amp; Feedback
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display text-sm font-semibold text-white">Venture &amp; Governance</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => go('profile')}
                  className="hover:text-[#D7F28D] transition-colors cursor-pointer"
                >
                  Student Registration &amp; Verification
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('dashboard')}
                  className="hover:text-[#D7F28D] transition-colors cursor-pointer"
                >
                  Founder Analytics Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('about')}
                  className="hover:text-[#D7F28D] transition-colors cursor-pointer"
                >
                  About MoveLoop
                </button>
              </li>
            </ul>
            <div className="pt-2 text-xs text-[#DCE9DF]/85 space-y-1">
              <p>Founder: Akshat Dwivedi · Enrollment: 0251MBA082</p>
              <p>DBS Global University · Selaqui, Dehradun, Uttarakhand</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#DCE9DF]/75">
          <p>© 2026 MoveLoop Academic Venture Prototype. Built for MBA Entrepreneurship &amp; Innovation.</p>
          <p>All prices displayed in Indian Rupees (INR). Simulated demonstration transactions only.</p>
        </div>
      </div>
    </footer>
  );
};

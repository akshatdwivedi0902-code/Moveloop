import React from 'react';
import { ArrowRight, Compass, Layers, ShieldCheck, Target } from 'lucide-react';
import { NavPage } from '../types/moveloop';
import { BUSINESS_ASSUMPTIONS, formatINR } from '../utils/economics';

interface AboutPageProps {
  onNavigate: (page: NavPage) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Header */}
      <section className="bg-white border border-[#164B3E]/12 rounded-2xl p-8 sm:p-10 space-y-5">
        <p className="text-xs font-semibold text-[#164B3E]">
          MBA Entrepreneurship &amp; Innovation Venture Assignment · DBS Global University
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#122620] max-w-3xl">
          MoveLoop – The Student Circular Economy Marketplace
        </h1>
        <p className="text-base text-[#3B5249] max-w-3xl leading-relaxed">
          Everything a student needs when moving in, from students who are moving out. MoveLoop
          connects graduating university students in Selaqui, Dehradun with incoming outstation
          students who need reliable, affordable accommodation essentials.
        </p>
        <div className="pt-2 flex flex-wrap gap-6 text-xs text-[#2A4038] border-t border-[#164B3E]/10">
          <span>
            <strong>Founder:</strong> Akshat Dwivedi
          </span>
          <span>
            <strong>Enrollment Number:</strong> <span className="font-mono">0251MBA082</span>
          </span>
          <span>
            <strong>University:</strong> DBS Global University
          </span>
          <span>
            <strong>Initial Pilot Market:</strong> Selaqui, Dehradun, Uttarakhand, India
          </span>
        </div>
      </section>

      {/* Vision, Mission, USP, Target Segment */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-lg bg-[#DCE9DF] text-[#164B3E] flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#122620]">Vision</h2>
          <p className="text-sm text-[#3B5249] leading-relaxed">
            To build India&apos;s most trusted student circular economy ecosystem.
          </p>
        </div>

        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-lg bg-[#DCE9DF] text-[#164B3E] flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#122620]">Mission</h2>
          <p className="text-sm text-[#3B5249] leading-relaxed">
            To make student living more affordable, convenient and sustainable through
            technology-enabled sharing and resale.
          </p>
        </div>

        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-lg bg-[#DCE9DF] text-[#164B3E] flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#122620]">Unique Selling Proposition</h2>
          <p className="text-sm text-[#3B5249] leading-relaxed">
            Everything a student needs when moving in, from students who are moving out—packaged
            with curated ready-to-move room bundles for instant PG and hostel setups.
          </p>
        </div>

        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-2.5">
          <div className="w-10 h-10 rounded-lg bg-[#DCE9DF] text-[#164B3E] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#122620]">
            Initial Target Customers &amp; Differentiation
          </h2>
          <p className="text-sm text-[#3B5249] leading-relaxed">
            First-year outstation MBA students at DBS Global University residing in PGs and rented
            accommodation in Selaqui. Differentiated through campus-based verification, affordable
            pre-owned products, customised room bundles, and coordinated local handovers.
          </p>
        </div>
      </section>

      {/* Business Model & MVP Validation Framework */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#164B3E] text-white rounded-2xl p-8 space-y-5">
          <h2 className="font-display text-2xl font-bold">
            MVP Validation Objective &amp; Unit Economics
          </h2>
          <p className="text-sm text-[#DCE9DF] leading-relaxed">
            The MoveLoop Version 1 pilot tests whether at least{' '}
            <strong>{BUSINESS_ASSUMPTIONS.mvpValidationTargetTransactions} university students</strong>{' '}
            will complete actual purchases of pre-owned accommodation essentials within a{' '}
            <strong>{BUSINESS_ASSUMPTIONS.targetPilotDays}-day pilot</strong>, at an average
            transaction value of{' '}
            <strong>{formatINR(BUSINESS_ASSUMPTIONS.averageTargetTransactionValue)}</strong> and an
            accepted marketplace commission of <strong>8%</strong>.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-xs text-[#DCE9DF]">Target Avg Order</p>
              <p className="font-display text-xl font-bold text-[#D7F28D] tabular-nums mt-1">
                {formatINR(BUSINESS_ASSUMPTIONS.averageTargetTransactionValue)}
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-xs text-[#DCE9DF]">Commission Rate</p>
              <p className="font-display text-xl font-bold text-[#D7F28D] tabular-nums mt-1">8%</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-xs text-[#DCE9DF]">Variable Cost / Order</p>
              <p className="font-display text-xl font-bold text-[#D7F28D] tabular-nums mt-1">
                {formatINR(BUSINESS_ASSUMPTIONS.variableCostPerCompletedTx)}
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-xs text-[#DCE9DF]">Monthly Fixed Cost</p>
              <p className="font-display text-xl font-bold text-[#D7F28D] tabular-nums mt-1">
                {formatINR(BUSINESS_ASSUMPTIONS.monthlyFixedOperatingCost)}
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-xs text-[#DCE9DF]">MVP Pilot Target</p>
              <p className="font-display text-xl font-bold text-[#D7F28D] tabular-nums mt-1">
                30 Orders / 30d
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-xs text-[#DCE9DF]">Monthly Customer Goal</p>
              <p className="font-display text-xl font-bold text-[#D7F28D] tabular-nums mt-1">
                {BUSINESS_ASSUMPTIONS.baseMonthlyCustomerTarget} Students
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#164B3E]/12 rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#122620]">
            Academic Prototype Scope (Version 1)
          </h2>
          <p className="text-xs text-[#3B5249] leading-relaxed">
            This application is a browser-based academic prototype built using React, TypeScript,
            and browser LocalStorage. It intentionally excludes online payment processing, digital
            wallets, escrow accounts, live GPS tracking, automated pricing algorithms, native mobile
            apps, and multi-university expansion for the Version 1 Selaqui pilot.
          </p>
          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#164B3E] text-white text-xs font-semibold hover:bg-[#0F372D] cursor-pointer"
            >
              Explore Marketplace <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2.5 rounded-xl border border-[#164B3E]/20 text-xs font-semibold text-[#164B3E] hover:bg-[#DCE9DF]/40 cursor-pointer"
            >
              Open Founder Dashboard
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

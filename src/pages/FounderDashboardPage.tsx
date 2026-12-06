import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMoveLoop } from '../context/MoveLoopContext';
import { VerificationStatus } from '../types/moveloop';
import {
  exportFeedbackCsv,
  exportOrdersCsv,
  exportProductsCsv,
  exportStudentsCsv,
  exportTransactionsCommissionCsv,
} from '../utils/csvExport';
import { BUSINESS_ASSUMPTIONS, formatINR } from '../utils/economics';

const STATUS_PIE_COLORS: Record<string, string> = {
  Completed: '#164B3E',
  'Ready for Handover': '#2E7D67',
  Confirmed: '#65A38C',
  Reserved: '#D7F28D',
  Cancelled: '#D97706',
};

export const FounderDashboardPage: React.FC = () => {
  const {
    state,
    metrics,
    updateStudentVerification,
    advanceOrderStatus,
    resetDemoData,
  } = useMoveLoop();

  const [studentFilter, setStudentFilter] = useState<VerificationStatus | 'All'>('All');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (!confirmResetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmResetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmResetOpen]);

  const filteredStudents = useMemo(() => {
    if (studentFilter === 'All') return state.students;
    return state.students.filter((s) => s.verificationStatus === studentFilter);
  }, [state.students, studentFilter]);

  // Chart 1: Transaction & Revenue Performance across completed transactions
  const revenueSeriesData = useMemo(() => {
    const completed = state.orders
      .filter((o) => o.status === 'Completed')
      .slice()
      .sort((a, b) => (a.completedAt || a.createdAt).localeCompare(b.completedAt || b.createdAt));

    let runningCommission = 0;
    return completed.map((o, idx) => {
      runningCommission += o.commissionAmount;
      return {
        label: o.referenceNumber.replace('ML-2026-', '#'),
        gmv: o.transactionValue,
        commission: o.commissionAmount,
        contribution: o.contributionMargin,
        cumulativeCommission: runningCommission,
        txIndex: idx + 1,
      };
    });
  }, [state.orders]);

  // Chart 2: Category-wise Product Distribution
  const categoryData = useMemo(() => {
    const map = new Map<string, { category: string; available: number; committed: number }>();
    for (const p of state.products) {
      const shortName =
        p.category === 'Storage and organisation'
          ? 'Storage'
          : p.category === 'Daily living essentials'
            ? 'Daily Living'
            : p.category === 'Academic materials'
              ? 'Academic'
              : p.category === 'Kitchen essentials'
                ? 'Kitchen'
                : p.category;
      const entry = map.get(shortName) || { category: shortName, available: 0, committed: 0 };
      if (p.availability === 'Available') {
        entry.available += 1;
      } else {
        entry.committed += 1;
      }
      map.set(shortName, entry);
    }
    return Array.from(map.values());
  }, [state.products]);

  // Chart 3: Order Status Distribution
  const orderStatusData = useMemo(() => {
    const statuses = ['Completed', 'Ready for Handover', 'Confirmed', 'Reserved', 'Cancelled'];
    return statuses
      .map((st) => ({
        name: st,
        value: state.orders.filter((o) => o.status === st).length,
      }))
      .filter((d) => d.value > 0);
  }, [state.orders]);

  // Chart 4: MVP Target & Monthly Customer Target Achievement
  const targetBenchmarkData = useMemo(
    () => [
      {
        stage: 'Simulated Done',
        transactions: metrics.completedTransactions,
      },
      {
        stage: 'Active Pipeline',
        transactions: metrics.completedTransactions + metrics.activePipelineOrders,
      },
      {
        stage: 'MVP Target (30d)',
        transactions: BUSINESS_ASSUMPTIONS.mvpValidationTargetTransactions,
      },
      {
        stage: 'Monthly Base Goal',
        transactions: BUSINESS_ASSUMPTIONS.baseMonthlyCustomerTarget,
      },
    ],
    [metrics.completedTransactions, metrics.activePipelineOrders],
  );

  const activePipelineOrders = useMemo(
    () =>
      state.orders.filter(
        (o) =>
          o.status === 'Reserved' ||
          o.status === 'Confirmed' ||
          o.status === 'Ready for Handover',
      ),
    [state.orders],
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#164B3E]">
            Founder Administration &amp; Venture Economics · Akshat Dwivedi (0251MBA082)
          </p>
          <h1 className="font-display text-3xl font-bold text-[#122620]">
            Founder Analytics Dashboard
          </h1>
          <p className="text-sm text-[#3B5249] max-w-3xl">
            Live operational metrics, 8% commission unit economics, student verification queue, and
            CSV exports. Figures below reflect <strong>simulated demonstration records</strong> stored
            in browser LocalStorage rather than validated real-world purchases.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-300 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors self-start lg:self-auto cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Demo Data
        </button>
      </div>

      {toastMsg ? (
        <div className="bg-[#DCE9DF]/70 border border-[#164B3E]/25 rounded-xl px-4 py-3 text-sm text-[#164B3E] flex items-center justify-between gap-4">
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-xs font-semibold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* MVP Validation Progress Banner */}
      <section className="bg-[#164B3E] text-white rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#D7F28D]">
              30-Day Pilot MVP Validation Objective (Simulated Prototype Tracker)
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              {metrics.completedTransactions} of {BUSINESS_ASSUMPTIONS.mvpValidationTargetTransactions}{' '}
              Simulated Completed Transactions ({metrics.mvpProgressPercent}%)
            </h2>
            <p className="text-xs text-[#DCE9DF] max-w-2xl">
              Target hypothesis: ≥ 30 students completing purchases within 30 days at ₹2,500 avg
              transaction value and 8% commission. Demonstration completions test workflow math and
              are not actual validated customer purchases.
            </p>
          </div>

          <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-right shrink-0">
            <p className="text-xs text-[#DCE9DF]">Remaining to 30-Tx Pilot Target</p>
            <p className="font-display text-2xl font-bold text-[#D7F28D] tabular-nums">
              {metrics.mvpRemainingTransactions} orders
            </p>
          </div>
        </div>

        <div className="w-full h-3.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-[#D7F28D] rounded-full transition-all duration-300"
            style={{ width: `${metrics.mvpProgressPercent}%` }}
          />
        </div>
      </section>

      {/* Primary KPI Grid — Community, Inventory, Orders & Financial Economics */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-[#122620]">
          Live Platform &amp; Unit Economics KPIs (Simulated)
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Registered Students',
              value: metrics.totalStudents,
              sub: `${metrics.approvedStudents} Approved · ${metrics.pendingStudents} Pending`,
            },
            {
              label: 'Approved / Pending / Active Sellers',
              value: `${metrics.approvedStudents} / ${metrics.pendingStudents} / ${metrics.activeSellers}`,
              sub: `${metrics.rejectedStudents} Rejected demonstration profiles`,
            },
            {
              label: 'Product Listings (Total / Available)',
              value: `${metrics.totalListings} / ${metrics.availableProducts}`,
              sub: `${metrics.reservedProducts} Reserved · ${metrics.soldProducts} Sold`,
            },
            {
              label: 'Reservations & Completions',
              value: `${metrics.totalReservations} / ${metrics.completedTransactions}`,
              sub: `${metrics.activePipelineOrders} In-progress · ${metrics.cancelledTransactions} Cancelled`,
            },
            {
              label: 'Gross Merchandise Value (GMV)',
              value: formatINR(metrics.grossMerchandiseValue),
              sub: 'Total value of completed items (not MoveLoop revenue)',
            },
            {
              label: 'Commission Revenue (8%)',
              value: formatINR(metrics.totalCommissionRevenue),
              sub: 'MoveLoop platform revenue = GMV × 8%',
            },
            {
              label: 'Average Transaction Value',
              value: formatINR(metrics.averageTransactionValue),
              sub: `Target benchmark: ${formatINR(BUSINESS_ASSUMPTIONS.averageTargetTransactionValue)}`,
            },
            {
              label: 'Contribution Margin',
              value: formatINR(metrics.totalContributionMargin),
              sub: `${metrics.contributionMarginPercent}% of commission · After ₹50/tx (${formatINR(metrics.totalVariableCosts)})`,
            },
            {
              label: 'Estimated Monthly Operating Result',
              value:
                metrics.estimatedOperatingResult >= 0
                  ? `+${formatINR(metrics.estimatedOperatingResult)}`
                  : `-${formatINR(Math.abs(metrics.estimatedOperatingResult))}`,
              sub: `Contribution − ${formatINR(BUSINESS_ASSUMPTIONS.monthlyFixedOperatingCost)} fixed cost`,
              highlight: metrics.estimatedOperatingResult >= 0 ? 'positive' : 'negative',
            },
            {
              label: 'Customer Satisfaction Rating',
              value: `${metrics.averageSatisfaction.toFixed(2)} / 5.0`,
              sub: `${metrics.feedbackCount} reviews · ${metrics.recommendRatePercent}% recommend`,
            },
            {
              label: 'Monthly Fixed Operating Cost',
              value: formatINR(BUSINESS_ASSUMPTIONS.monthlyFixedOperatingCost),
              sub: `Base monthly target: ${BUSINESS_ASSUMPTIONS.baseMonthlyCustomerTarget} customers`,
            },
            {
              label: 'MVP Target Achievement',
              value: `${metrics.mvpProgressPercent}%`,
              sub: `${metrics.completedTransactions} / ${BUSINESS_ASSUMPTIONS.mvpValidationTargetTransactions} completed`,
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white border border-[#164B3E]/12 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-2"
            >
              <p className="text-xs font-medium text-[#5F746B]">{kpi.label}</p>
              <p
                className={`font-display text-xl sm:text-2xl font-bold tabular-nums ${
                  kpi.highlight === 'negative'
                    ? 'text-amber-700'
                    : kpi.highlight === 'positive'
                      ? 'text-[#164B3E]'
                      : 'text-[#122620]'
                }`}
              >
                {kpi.value}
              </p>
              <p className="text-[11px] text-[#3B5249] leading-snug">{kpi.sub}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#164B3E]/12 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#2A4038]">
          <div>
            <span className="font-semibold text-[#164B3E]">Unit Economics Model:</span>{' '}
            Commission = Transaction Value × 8% · Contribution = Commission − ₹50 · Operating Result
            = Total Contribution − ₹6,000
          </div>
          <div className="font-mono tabular-nums text-[#164B3E]">
            Break-even at ₹2,500 ATV: <strong>{metrics.breakEvenTransactionsAtTargetATV}</strong>{' '}
            transactions/month
          </div>
        </div>
      </section>

      {/* Interactive Recharts Visualizations */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Transaction & Commission Performance */}
        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#122620]">
              Transaction &amp; Commission Revenue Performance
            </h3>
            <p className="text-xs text-[#5F746B]">
              GMV vs. 8% MoveLoop Commission &amp; Cumulative Commission across completed orders
            </p>
          </div>
          <div className="h-72 w-full">
            {revenueSeriesData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#5F746B]">
                Complete a simulated order to populate revenue charts.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={revenueSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE6" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#3B5249' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#3B5249' }} />
                  <Tooltip
                    formatter={(value) => formatINR(Number(value ?? 0))}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #DCE9DF',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="gmv" name="Transaction GMV (₹)" fill="#DCE9DF" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="commission"
                    name="8% Commission (₹)"
                    fill="#164B3E"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="cumulativeCommission"
                    name="Cumulative Commission (₹)"
                    stroke="#65A38C"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Category-wise Product Distribution */}
        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#122620]">
              Category-Wise Inventory Distribution
            </h3>
            <p className="text-xs text-[#5F746B]">
              Available vs. Reserved/Sold listings across MoveLoop categories
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE6" />
                <XAxis
                  dataKey="category"
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={54}
                  tick={{ fontSize: 11, fill: '#3B5249' }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#3B5249' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DCE9DF',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="available" name="Available" stackId="a" fill="#164B3E" />
                <Bar
                  dataKey="committed"
                  name="Reserved / Sold"
                  stackId="a"
                  fill="#D7F28D"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Order Status Distribution */}
        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#122620]">
              Order Status Distribution
            </h3>
            <p className="text-xs text-[#5F746B]">
              Breakdown of simulated reservations, handovers, completions, and cancellations
            </p>
          </div>
          <div className="h-72 w-full grid grid-cols-1 sm:grid-cols-12 items-center">
            <div className="sm:col-span-7 h-56 sm:h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {orderStatusData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_PIE_COLORS[entry.name] || '#164B3E'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #DCE9DF',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="sm:col-span-5 space-y-2 text-xs">
              {orderStatusData.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: STATUS_PIE_COLORS[item.name] || '#164B3E' }}
                    />
                    <span className="text-[#2A4038]">{item.name}</span>
                  </div>
                  <span className="font-mono font-semibold text-[#122620] tabular-nums">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart 4: MVP & Pilot Target Benchmark */}
        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#122620]">
              MVP Target Achievement &amp; Pilot Benchmark
            </h3>
            <p className="text-xs text-[#5F746B]">
              Simulated completions + pipeline compared to 30-tx MVP target &amp; 50-customer goal
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={targetBenchmarkData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE6" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#3B5249' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#3B5249' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #DCE9DF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="transactions" name="Transactions" radius={[6, 6, 0, 0]}>
                  {targetBenchmarkData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={i === 0 ? '#164B3E' : i === 1 ? '#3B7A69' : i === 2 ? '#D7F28D' : '#DCE9DF'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Active Order Pipeline Quick Completion */}
      {activePipelineOrders.length > 0 ? (
        <section className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#122620]">
                Active Reservation Pipeline
              </h2>
              <p className="text-xs text-[#5F746B]">
                Simulate transaction completion directly to observe immediate updates in GMV, 8%
                commission, and MVP target progress.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#164B3E]/12 text-[#5F746B]">
                  <th className="py-2.5 pr-4 font-semibold">Reference</th>
                  <th className="py-2.5 pr-4 font-semibold">Item</th>
                  <th className="py-2.5 pr-4 font-semibold">Buyer</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">Value</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">8% Fee</th>
                  <th className="py-2.5 pr-4 font-semibold">Status</th>
                  <th className="py-2.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#164B3E]/8">
                {activePipelineOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F6F7F1]/70">
                    <td className="py-3 pr-4 font-mono font-semibold text-[#164B3E]">
                      {ord.referenceNumber}
                    </td>
                    <td className="py-3 pr-4 text-[#122620] font-medium">{ord.itemName}</td>
                    <td className="py-3 pr-4 text-[#3B5249]">{ord.buyerName}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">
                      {formatINR(ord.transactionValue)}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums text-[#164B3E]">
                      {formatINR(ord.commissionAmount)}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-amber-700">{ord.status}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          const res = advanceOrderStatus(ord.id, 'Completed');
                          showToast(res.message);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#164B3E] text-white font-semibold hover:bg-[#0F372D] cursor-pointer whitespace-nowrap"
                      >
                        Simulate Completion
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Founder Verification Administration Panel */}
      <section className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#164B3E] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#122620]">
                Student Verification Administration Panel
              </h2>
              <p className="text-xs text-[#5F746B]">
                Manually approve or reject demonstration student profiles. Only Approved profiles can
                list items or place reservations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#DCE9DF]/50 rounded-lg self-start">
            {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStudentFilter(st)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  studentFilter === st ? 'bg-white text-[#164B3E] shadow-sm' : 'text-[#3B5249]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#164B3E]/12 text-[#5F746B]">
                <th className="py-2.5 pr-4 font-semibold">Student</th>
                <th className="py-2.5 pr-4 font-semibold">Enrollment</th>
                <th className="py-2.5 pr-4 font-semibold">Programme &amp; Housing</th>
                <th className="py-2.5 pr-4 font-semibold">Preference</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 text-right font-semibold">Verification Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#164B3E]/8">
              {filteredStudents.map((stu) => (
                <tr key={stu.id} className="hover:bg-[#F6F7F1]/70">
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-[#122620]">{stu.fullName}</p>
                    <p className="text-[11px] text-[#5F746B]">{stu.email}</p>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#164B3E]">{stu.enrollmentNumber}</td>
                  <td className="py-3 pr-4 text-[#3B5249]">
                    <p>{stu.programme} · {stu.academicYear}</p>
                    <p className="text-[11px] text-[#5F746B]">{stu.accommodationType}</p>
                  </td>
                  <td className="py-3 pr-4 text-[#2A4038]">{stu.preference}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`font-semibold ${
                        stu.verificationStatus === 'Approved'
                          ? 'text-[#164B3E]'
                          : stu.verificationStatus === 'Pending'
                            ? 'text-amber-700'
                            : 'text-red-700'
                      }`}
                    >
                      {stu.verificationStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {stu.verificationStatus !== 'Approved' ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateStudentVerification(stu.id, 'Approved');
                            showToast(`${stu.fullName} approved for marketplace access.`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#164B3E] text-white font-semibold hover:bg-[#0F372D] cursor-pointer"
                        >
                          <Check className="w-3 h-3" /> Approve
                        </button>
                      ) : null}
                      {stu.verificationStatus !== 'Rejected' ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateStudentVerification(stu.id, 'Rejected');
                            showToast(`${stu.fullName} marked as Rejected.`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-300 text-red-700 font-semibold hover:bg-red-50 cursor-pointer"
                        >
                          <X className="w-3 h-3" /> Reject
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Downloadable CSV Reports */}
      <section className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#122620]">
            Downloadable CSV Reports
          </h2>
          <p className="text-xs text-[#5F746B]">
            Export live records currently stored in MoveLoop LocalStorage for MBA venture
            evaluation and audit.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            {
              title: 'Student Registrations',
              count: `${state.students.length} records`,
              onClick: () => exportStudentsCsv(state.students),
            },
            {
              title: 'Product Listings',
              count: `${state.products.length} records`,
              onClick: () => exportProductsCsv(state.products),
            },
            {
              title: 'Order Records',
              count: `${state.orders.length} records`,
              onClick: () => exportOrdersCsv(state.orders),
            },
            {
              title: 'Commission & Revenue',
              count: `${metrics.completedTransactions} completed`,
              onClick: () => exportTransactionsCommissionCsv(state.orders),
            },
            {
              title: 'Customer Feedback',
              count: `${state.feedbacks.length} reviews`,
              onClick: () => exportFeedbackCsv(state.feedbacks),
            },
          ].map((rep) => (
            <button
              key={rep.title}
              type="button"
              onClick={rep.onClick}
              className="flex flex-col justify-between gap-2 p-4 rounded-xl border border-[#164B3E]/15 bg-[#F6F7F1] hover:bg-[#DCE9DF]/60 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <Download className="w-4 h-4 text-[#164B3E]" />
                <span className="font-mono text-[11px] text-[#5F746B] tabular-nums">
                  {rep.count}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#122620]">{rep.title} (.CSV)</span>
            </button>
          ))}
        </div>
      </section>

      {/* Reset Demo Data Confirmation Modal */}
      {confirmResetOpen ? (
        <div
          className="fixed inset-0 z-50 bg-[#0F372D]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-[#164B3E]/15"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-[#122620]">
                  Reset All Demonstration Data?
                </h3>
                <p className="text-xs text-[#3B5249] leading-relaxed">
                  This will clear your custom student registrations, seller listings, reservations,
                  simulated completions, and feedback from browser LocalStorage and restore the
                  original MoveLoop demonstration dataset.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#164B3E]/20 text-xs font-semibold text-[#164B3E] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetOpen(false);
                  showToast('Demonstration dataset restored to initial state.');
                }}
                className="px-4 py-2 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800 cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

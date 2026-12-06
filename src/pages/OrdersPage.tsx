import React, { useMemo, useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Star, X } from 'lucide-react';
import { useMoveLoop } from '../context/MoveLoopContext';
import { NavPage, OrderRecord, OrderStatus } from '../types/moveloop';
import { formatINR } from '../utils/economics';

interface OrdersPageProps {
  onNavigate: (page: NavPage) => void;
}

const STATUS_STEPS: OrderStatus[] = [
  'Reserved',
  'Confirmed',
  'Ready for Handover',
  'Completed',
];

export const OrdersPage: React.FC<OrdersPageProps> = ({ onNavigate }) => {
  const { state, activeStudent, metrics, advanceOrderStatus, submitFeedback } = useMoveLoop();
  const [scopeFilter, setScopeFilter] = useState<'all' | 'mine'>('all');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'All'>('All');
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const [feedbackOrder, setFeedbackOrder] = useState<OrderRecord | null>(null);
  const [overallRating, setOverallRating] = useState(5);
  const [qualityRating, setQualityRating] = useState(5);
  const [affordabilityRating, setAffordabilityRating] = useState(5);
  const [convenienceRating, setConvenienceRating] = useState(5);
  const [wouldRecommend, setWouldRecommend] = useState<'Yes' | 'Maybe' | 'No'>('Yes');
  const [writtenFeedback, setWrittenFeedback] = useState('');

  const visibleOrders = useMemo(() => {
    return state.orders.filter((o) => {
      if (
        scopeFilter === 'mine' &&
        activeStudent &&
        o.buyerId !== activeStudent.id &&
        o.sellerId !== activeStudent.id
      ) {
        return false;
      }
      if (statusFilter !== 'All' && o.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [state.orders, scopeFilter, statusFilter, activeStudent]);

  const openFeedbackModal = (order: OrderRecord) => {
    setOverallRating(5);
    setQualityRating(5);
    setAffordabilityRating(5);
    setConvenienceRating(5);
    setWouldRecommend('Yes');
    setWrittenFeedback('');
    setFeedbackOrder(order);
  };

  React.useEffect(() => {
    if (!feedbackOrder) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFeedbackOrder(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [feedbackOrder]);

  const handleStatusChange = (orderId: string, next: OrderStatus) => {
    const res = advanceOrderStatus(orderId, next);
    setBannerMsg(res.message);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackOrder) return;
    const res = submitFeedback({
      orderId: feedbackOrder.id,
      overallRating,
      qualityRating,
      affordabilityRating,
      convenienceRating,
      wouldRecommend,
      writtenFeedback:
        writtenFeedback.trim() || 'Smooth campus handover and fair student pricing.',
    });
    setBannerMsg(res.message);
    if (res.ok) {
      setFeedbackOrder(null);
      setWrittenFeedback('');
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#164B3E]">
            Order Workflow &amp; Simulated Handover Tracking · Pay on Handover
          </p>
          <h1 className="font-display text-3xl font-bold text-[#122620] mt-1">
            My Orders &amp; Customer Feedback
          </h1>
          <p className="text-sm text-[#3B5249] mt-1">
            Advance simulated reservations through handover completion and submit post-order
            ratings. No real payment processing is integrated in this prototype.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 bg-[#DCE9DF]/60 rounded-lg">
            <button
              type="button"
              onClick={() => setScopeFilter('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                scopeFilter === 'all' ? 'bg-white text-[#164B3E] shadow-sm' : 'text-[#3B5249]'
              }`}
            >
              All Demo Orders ({state.orders.length})
            </button>
            <button
              type="button"
              onClick={() => setScopeFilter('mine')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                scopeFilter === 'mine' ? 'bg-white text-[#164B3E] shadow-sm' : 'text-[#3B5249]'
              }`}
            >
              My Profile Orders
            </button>
          </div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', ...STATUS_STEPS, 'Cancelled'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              statusFilter === st
                ? 'bg-[#164B3E] text-white'
                : 'bg-white border border-[#164B3E]/15 text-[#3B5249] hover:border-[#164B3E]/35'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {bannerMsg ? (
        <div className="bg-[#DCE9DF]/70 border border-[#164B3E]/25 rounded-xl px-4 py-3 text-sm text-[#164B3E] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{bannerMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMsg(null)}
            className="text-xs font-semibold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {visibleOrders.length === 0 ? (
        <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-12 text-center space-y-4">
          <p className="font-display text-lg font-semibold text-[#122620]">No orders found</p>
          <p className="text-sm text-[#5F746B]">
            Reserve an item from the Marketplace or a Room Bundle to see live order tracking here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="px-5 py-2.5 rounded-xl bg-[#164B3E] text-white text-sm font-semibold hover:bg-[#0F372D] cursor-pointer"
          >
            Browse Marketplace
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => {
            const existingFeedback = state.feedbacks.find((f) => f.orderId === order.id);
            const currentStepIdx = STATUS_STEPS.indexOf(order.status);

            return (
              <article
                key={order.id}
                className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F746B]">
                      <span className="font-mono font-semibold text-[#164B3E]">
                        {order.referenceNumber}
                      </span>
                      <span>·</span>
                      <span>{order.itemCategory}</span>
                      <span>·</span>
                      <span>{order.handoverMethod}</span>
                      <span>·</span>
                      <span className="font-mono">Handover: {order.handoverDate}</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#122620]">
                      {order.itemName}
                    </h2>
                    <p className="text-xs text-[#3B5249]">
                      Buyer: <strong>{order.buyerName}</strong> ({order.buyerEnrollment}) · Seller:{' '}
                      <strong>{order.sellerName}</strong> · Hub: {order.pickupLocation}
                    </p>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1">
                    <p className="font-display text-2xl font-bold text-[#164B3E] tabular-nums">
                      {formatINR(order.transactionValue)}
                    </p>
                    <p className="text-xs text-[#5F746B] tabular-nums">
                      {order.status === 'Completed'
                        ? 'Simulated 8% Commission:'
                        : 'Projected 8% Commission:'}{' '}
                      {formatINR(order.commissionAmount)} · Status:{' '}
                      <strong
                        className={
                          order.status === 'Completed'
                            ? 'text-[#164B3E]'
                            : order.status === 'Cancelled'
                              ? 'text-red-700'
                              : 'text-amber-700'
                        }
                      >
                        {order.status}
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Progress Stepper */}
                {order.status !== 'Cancelled' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {STATUS_STEPS.map((step, idx) => {
                      const reached = currentStepIdx >= idx;
                      return (
                        <div
                          key={step}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium ${
                            reached
                              ? 'bg-[#DCE9DF]/65 border-[#164B3E]/30 text-[#164B3E] font-semibold'
                              : 'bg-[#F6F7F1] border-[#164B3E]/10 text-[#6B7F77]'
                          }`}
                        >
                          0{idx + 1}. {step}
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                {/* Action Buttons */}
                <div className="pt-3 border-t border-[#164B3E]/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === 'Reserved' ? (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order.id, 'Confirmed')}
                        className="px-3.5 py-2 rounded-lg bg-[#DCE9DF] text-[#164B3E] text-xs font-semibold hover:bg-[#cddfd1] cursor-pointer"
                      >
                        Confirm Order
                      </button>
                    ) : null}
                    {order.status === 'Confirmed' ? (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(order.id, 'Ready for Handover')}
                        className="px-3.5 py-2 rounded-lg bg-[#DCE9DF] text-[#164B3E] text-xs font-semibold hover:bg-[#cddfd1] cursor-pointer"
                      >
                        Mark Ready for Handover
                      </button>
                    ) : null}
                    {(order.status === 'Reserved' ||
                      order.status === 'Confirmed' ||
                      order.status === 'Ready for Handover') ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(order.id, 'Completed')}
                          className="px-4 py-2 rounded-lg bg-[#164B3E] text-white text-xs font-semibold hover:bg-[#0F372D] cursor-pointer"
                        >
                          Simulate Transaction Completion
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(order.id, 'Cancelled')}
                          className="px-3.5 py-2 rounded-lg border border-red-300 text-red-700 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                        >
                          Cancel Reservation
                        </button>
                      </>
                    ) : null}

                    {order.status === 'Completed' && !existingFeedback ? (
                      <button
                        type="button"
                        onClick={() => openFeedbackModal(order)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D7F28D] text-[#164B3E] text-xs font-semibold hover:bg-[#cae975] cursor-pointer"
                      >
                        <MessageSquarePlus className="w-4 h-4" />
                        Submit Order Feedback
                      </button>
                    ) : null}
                  </div>

                  {existingFeedback ? (
                    <div className="text-xs text-[#3B5249] flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-[#164B3E] fill-[#D7F28D]" />
                      <span>
                        Rated <strong>{existingFeedback.overallRating}/5</strong> · Recommend:{' '}
                        {existingFeedback.wouldRecommend}
                      </span>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Customer Feedback Summary Section */}
      <section className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#164B3E]/10 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#122620]">
              Customer Feedback Log
            </h2>
            <p className="text-xs text-[#5F746B] mt-0.5">
              Post-completion student ratings feeding the Founder Dashboard CSAT metric.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-display text-2xl font-bold text-[#164B3E] tabular-nums">
              {metrics.averageSatisfaction.toFixed(2)} / 5.00
            </p>
            <p className="text-xs text-[#5F746B] tabular-nums">
              Based on {metrics.feedbackCount} reviews · {metrics.recommendRatePercent}% would recommend
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.feedbacks.map((fb) => (
            <div
              key={fb.id}
              className="p-4 rounded-xl bg-[#F6F7F1] border border-[#164B3E]/10 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-[#164B3E]">{fb.orderReference}</span>
                <span className="font-semibold text-[#122620] tabular-nums">
                  Overall: {fb.overallRating}/5
                </span>
              </div>
              <p className="text-sm font-semibold text-[#122620]">{fb.itemName}</p>
              <p className="text-xs text-[#3B5249] leading-relaxed">“{fb.writtenFeedback}”</p>
              <p className="text-[11px] text-[#5F746B] tabular-nums">
                {fb.studentName} · Quality {fb.qualityRating}/5 · Affordability {fb.affordabilityRating}/5 · Convenience {fb.convenienceRating}/5 · Recommend: {fb.wouldRecommend}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Feedback Modal */}
      {feedbackOrder ? (
        <div
          className="fixed inset-0 z-50 bg-[#0F372D]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setFeedbackOrder(null)}
        >
          <form
            onSubmit={handleFeedbackSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-[#164B3E]/15 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#122620]">
                  Rate Your MoveLoop Handover
                </h3>
                <p className="text-xs text-[#5F746B]">
                  {feedbackOrder.referenceNumber} · {feedbackOrder.itemName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackOrder(null)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center hover:bg-[#DCE9DF]/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Overall Satisfaction', value: overallRating, setter: setOverallRating },
                { label: 'Product Quality', value: qualityRating, setter: setQualityRating },
                { label: 'Affordability', value: affordabilityRating, setter: setAffordabilityRating },
                { label: 'Handover Convenience', value: convenienceRating, setter: setConvenienceRating },
              ].map((field) => (
                <div key={field.label}>
                  <label className="block text-xs font-medium text-[#122620] mb-1">
                    {field.label} (1–5)
                  </label>
                  <select
                    value={field.value}
                    onChange={(e) => field.setter(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm bg-white tabular-nums"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#122620] mb-1">
                Willingness to Recommend MoveLoop
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Yes', 'Maybe', 'No'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setWouldRecommend(opt)}
                    className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                      wouldRecommend === opt
                        ? 'bg-[#164B3E] text-white border-[#164B3E]'
                        : 'bg-white text-[#3B5249] border-[#164B3E]/20'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#122620] mb-1">
                Written Feedback
              </label>
              <textarea
                rows={3}
                required
                value={writtenFeedback}
                onChange={(e) => setWrittenFeedback(e.target.value)}
                placeholder="Share how much you saved and how the handover went..."
                className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFeedbackOrder(null)}
                className="px-4 py-2 rounded-lg border border-[#164B3E]/20 text-xs font-semibold text-[#164B3E] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#164B3E] text-white text-xs font-semibold hover:bg-[#0F372D] cursor-pointer"
              >
                Submit Feedback
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
};

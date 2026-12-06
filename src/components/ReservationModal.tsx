import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useMoveLoop } from '../context/MoveLoopContext';
import { HandoverMethod, NavPage, OrderRecord, Product, RoomBundle } from '../types/moveloop';
import { calculateCommission, formatINR } from '../utils/economics';

interface ReservationModalProps {
  target:
    | { type: 'product'; product: Product }
    | { type: 'bundle'; bundle: RoomBundle }
    | null;
  onClose: () => void;
  onNavigate: (page: NavPage) => void;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  target,
  onClose,
  onNavigate,
}) => {
  const { activeStudent, reserveProduct, reserveBundle } = useMoveLoop();
  const [handoverMethod, setHandoverMethod] = useState<HandoverMethod>('Self-Pickup (Selaqui)');
  const [handoverDate, setHandoverDate] = useState<string>(
    new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const targetKey = target
    ? target.type === 'product'
      ? `product-${target.product.id}`
      : `bundle-${target.bundle.id}`
    : '';

  useEffect(() => {
    setError(null);
    setConfirmedOrder(null);
    setNotes('');
    setHandoverMethod('Self-Pickup (Selaqui)');
    setHandoverDate(new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10));
  }, [targetKey]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const itemName = target.type === 'product' ? target.product.name : target.bundle.name;
  const price = target.type === 'product' ? target.product.resalePrice : target.bundle.bundlePrice;
  const pickupLocation =
    target.type === 'product' ? target.product.pickupLocation : target.bundle.pickupLocation;
  const sellerLabel =
    target.type === 'product' ? target.product.sellerName : 'MoveLoop Bundle Desk (Selaqui)';

  const isApproved = activeStudent?.verificationStatus === 'Approved';
  const commissionPreview = calculateCommission(price);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!handoverDate) {
      setError('Please choose a preferred handover date.');
      return;
    }

    const res =
      target.type === 'product'
        ? reserveProduct(target.product.id, { handoverMethod, handoverDate, notes })
        : reserveBundle(target.bundle.id, { handoverMethod, handoverDate, notes });

    if (!res.ok) {
      setError(res.message);
      return;
    }

    if (res.data && 'referenceNumber' in res.data) {
      setConfirmedOrder(res.data);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F372D]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reservation-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#164B3E]/15 rounded-2xl max-w-lg w-full overflow-hidden shadow-xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#164B3E]/10 bg-[#F6F7F1]">
          <h2 id="reservation-modal-title" className="font-display text-lg font-bold text-[#164B3E]">
            {confirmedOrder ? 'Reservation Confirmed' : 'Reserve Item for Campus Handover'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#3B5249] hover:bg-[#DCE9DF]/60 transition-colors cursor-pointer"
            aria-label="Close reservation dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#DCE9DF]/50 border border-[#164B3E]/15">
              <CheckCircle2 className="w-6 h-6 text-[#164B3E] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#164B3E]">
                  Order Reference:{' '}
                  <span className="font-mono">{confirmedOrder.referenceNumber}</span>
                </p>
                <p className="text-xs text-[#2A4038]">
                  Status: {confirmedOrder.status} · Simulated academic reservation (no online payment charged).
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm border-t border-b border-[#164B3E]/10 py-4">
              <div className="flex justify-between gap-4">
                <span className="text-[#5F746B]">Item</span>
                <span className="font-medium text-[#122620] text-right">{confirmedOrder.itemName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5F746B]">Total Payable on Handover</span>
                <span className="font-semibold text-[#164B3E] tabular-nums">
                  {formatINR(confirmedOrder.transactionValue)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5F746B]">Handover Method</span>
                <span className="text-[#122620]">{confirmedOrder.handoverMethod}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5F746B]">Preferred Date</span>
                <span className="font-mono text-xs text-[#122620]">{confirmedOrder.handoverDate}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5F746B]">Location</span>
                <span className="text-[#122620] text-right">{confirmedOrder.pickupLocation}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm font-medium text-[#164B3E] hover:bg-[#DCE9DF]/40 cursor-pointer"
              >
                Continue Browsing
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('orders');
                }}
                className="flex-1 px-4 py-2.5 rounded-lg bg-[#164B3E] text-white text-sm font-semibold hover:bg-[#0F372D] cursor-pointer"
              >
                Track &amp; Complete in My Orders
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="p-6 space-y-5">
            {!isApproved ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-sm space-y-1">
                    <p className="font-semibold">
                      Student Verification Required ({activeStudent?.verificationStatus || 'Not Selected'})
                    </p>
                    <p className="text-xs leading-relaxed">
                      Only <strong>Approved</strong> students can reserve items on MoveLoop. Switch
                      to an approved profile in Student Profile or approve your registration in the
                      Founder Dashboard.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('profile');
                    }}
                    className="px-3 py-1.5 rounded-md bg-white border border-amber-400 text-xs font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
                  >
                    Open Student Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('dashboard');
                    }}
                    className="px-3 py-1.5 rounded-md bg-[#164B3E] text-xs font-semibold text-white hover:bg-[#0F372D] cursor-pointer"
                  >
                    Approve in Founder Dashboard
                  </button>
                </div>
              </div>
            ) : null}

            <div className="p-4 rounded-xl bg-[#F6F7F1] border border-[#164B3E]/12 space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5F746B]">
                    {target.type === 'bundle' ? 'Ready-to-Move Bundle' : 'Pre-Owned Listing'} · {sellerLabel}
                  </p>
                  <p className="font-display font-semibold text-[#122620]">{itemName}</p>
                </div>
                <p className="font-display text-lg font-bold text-[#164B3E] tabular-nums shrink-0">
                  {formatINR(price)}
                </p>
              </div>
              <p className="text-xs text-[#3B5249]">
                Total Payable on Handover: <strong className="tabular-nums">{formatINR(price)}</strong> ·
                Includes 8% platform service model ({formatINR(commissionPreview)} simulated commission) · No online payment needed.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#122620] mb-1.5">
                  Handover Option
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(['Self-Pickup (Selaqui)', 'Local Delivery (Selaqui)'] as HandoverMethod[]).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setHandoverMethod(method)}
                        className={`px-3.5 py-2.5 rounded-lg border text-left text-sm transition-colors cursor-pointer ${
                          handoverMethod === method
                            ? 'bg-[#DCE9DF] border-[#164B3E] text-[#164B3E] font-semibold'
                            : 'bg-white border-[#164B3E]/15 text-[#3B5249] hover:border-[#164B3E]/35'
                        }`}
                      >
                        {method}
                      </button>
                    ),
                  )}
                </div>
                <p className="mt-1.5 text-xs text-[#5F746B]">Pickup Hub: {pickupLocation}</p>
              </div>

              <div>
                <label htmlFor="handover-date" className="block text-sm font-medium text-[#122620] mb-1.5">
                  Preferred Handover Date
                </label>
                <input
                  id="handover-date"
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={handoverDate}
                  onChange={(e) => setHandoverDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 bg-white text-sm text-[#122620]"
                />
              </div>

              <div>
                <label htmlFor="handover-notes" className="block text-sm font-medium text-[#122620] mb-1.5">
                  Coordination Note (Optional)
                </label>
                <input
                  id="handover-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., After 4:30 PM near DBS Gate 2"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 bg-white text-sm text-[#122620]"
                />
              </div>
            </div>

            {error ? (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm font-medium text-[#164B3E] hover:bg-[#DCE9DF]/40 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!isApproved}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isApproved
                    ? 'bg-[#164B3E] text-white hover:bg-[#0F372D] cursor-pointer'
                    : 'bg-[#DCE9DF] text-[#5F746B] cursor-not-allowed'
                }`}
              >
                Confirm Reservation
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

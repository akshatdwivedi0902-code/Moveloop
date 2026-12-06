import React from 'react';
import { Calendar, MapPin, ShieldCheck, User, X } from 'lucide-react';
import { Product } from '../types/moveloop';
import { calculateSavingsPercent, formatINR } from '../utils/economics';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onReserve: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onReserve,
}) => {
  React.useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const savingsPct = calculateSavingsPercent(product.originalPrice, product.resalePrice);
  const savingsAmount = Math.max(0, product.originalPrice - product.resalePrice);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F372D]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#164B3E]/15 rounded-2xl max-w-3xl w-full overflow-hidden shadow-xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#164B3E]/10">
          <p className="text-xs font-medium text-[#3B5249]">
            {product.category} · {product.condition} · {product.availability}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#3B5249] hover:bg-[#DCE9DF]/60 transition-colors cursor-pointer"
            aria-label="Close product details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-[#EEF3ED] aspect-[4/3] md:aspect-auto md:min-h-[340px]">
            <ProductVisual
              imageUrl={product.imageUrl}
              visualKey={product.visualKey}
              category={product.category}
              alt={product.name}
              className="w-full h-full"
            />
          </div>

          <div className="p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <h2
                id="product-detail-title"
                className="font-display text-xl font-bold text-[#122620] leading-snug"
              >
                {product.name}
              </h2>

              <div className="flex items-baseline gap-3">
                <span className="font-display text-2xl font-bold text-[#164B3E] tabular-nums">
                  {formatINR(product.resalePrice)}
                </span>
                <span className="text-sm text-[#5F746B] line-through tabular-nums">
                  {formatINR(product.originalPrice)}
                </span>
                {savingsPct > 0 ? (
                  <span className="text-xs font-semibold text-[#164B3E] bg-[#D7F28D] px-2 py-0.5 rounded-md tabular-nums">
                    Save {savingsPct}% ({formatINR(savingsAmount)})
                  </span>
                ) : null}
              </div>

              <p className="text-sm text-[#3B5249] leading-relaxed">{product.description}</p>

              <div className="pt-2 border-t border-[#164B3E]/10 space-y-2.5 text-sm text-[#2A4038]">
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-[#164B3E] shrink-0" />
                  <span>
                    Seller: <strong>{product.sellerName}</strong> ({product.sellerProgramme})
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#164B3E] shrink-0" />
                  <span>Pickup: {product.pickupLocation}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-[#164B3E] shrink-0" />
                  <span>Available from: {product.availabilityDate}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#164B3E] shrink-0" />
                  <span>Campus-verified seller profile · Local handover in Selaqui</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#164B3E]/10 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm font-medium text-[#164B3E] hover:bg-[#DCE9DF]/40 transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={product.availability !== 'Available'}
                onClick={() => {
                  onClose();
                  onReserve(product);
                }}
                className={`flex-1 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  product.availability === 'Available'
                    ? 'bg-[#164B3E] text-white hover:bg-[#0F372D] cursor-pointer'
                    : 'bg-[#DCE9DF] text-[#5F746B] cursor-not-allowed'
                }`}
              >
                {product.availability === 'Available'
                  ? 'Reserve Now'
                  : `Currently ${product.availability}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

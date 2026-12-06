import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Trash2,
  X,
} from 'lucide-react';
import { useMoveLoop } from '../context/MoveLoopContext';
import {
  NavPage,
  Product,
  ProductCategory,
  ProductCondition,
} from '../types/moveloop';
import { calculateSavingsPercent, formatINR } from '../utils/economics';
import { ProductVisual } from '../components/ProductVisual';

interface SellItemPageProps {
  onNavigate: (page: NavPage) => void;
}

const CATEGORIES: ProductCategory[] = [
  'Furniture',
  'Electronics',
  'Academic materials',
  'Kitchen essentials',
  'Bicycles',
  'Daily living essentials',
  'Storage and organisation',
];

const CONDITIONS: ProductCondition[] = ['Like New', 'Gently Used', 'Good', 'Fair'];

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxWidth = 640;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const SellItemPage: React.FC<SellItemPageProps> = ({ onNavigate }) => {
  const {
    state,
    activeStudent,
    createListing,
    updateListing,
    deleteListing,
    markListingSold,
  } = useMoveLoop();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Furniture');
  const [description, setDescription] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [resalePrice, setResalePrice] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('Like New');
  const [pickupLocation, setPickupLocation] = useState('Rajawala Road PG Lane, Selaqui');
  const [availabilityDate, setAvailabilityDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editResalePrice, setEditResalePrice] = useState('');
  const [editCondition, setEditCondition] = useState<ProductCondition>('Like New');
  const [editPickup, setEditPickup] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  React.useEffect(() => {
    if (!editingProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingProduct]);

  const isApproved = activeStudent?.verificationStatus === 'Approved';

  const myListings = useMemo(
    () => state.products.filter((p) => p.sellerId === activeStudent?.id),
    [state.products, activeStudent],
  );

  const previewSavings = calculateSavingsPercent(Number(originalPrice), Number(resalePrice));

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFeedbackMsg({ ok: false, text: 'Please select an image smaller than 5 MB.' });
      return;
    }
    try {
      setUploading(true);
      const dataUrl = await compressImageFile(file);
      setImageUrl(dataUrl);
      setFeedbackMsg(null);
    } catch (err) {
      setFeedbackMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Failed to process image.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);

    const orig = Number(originalPrice);
    const resale = Number(resalePrice);

    if (!name.trim() || !description.trim() || !pickupLocation.trim()) {
      setFeedbackMsg({ ok: false, text: 'Please complete all required listing fields.' });
      return;
    }
    if (Number.isNaN(orig) || orig <= 0 || Number.isNaN(resale) || resale <= 0) {
      setFeedbackMsg({ ok: false, text: 'Original and resale prices must be greater than ₹0.' });
      return;
    }
    if (resale > orig) {
      setFeedbackMsg({
        ok: false,
        text: 'Resale price cannot exceed original purchase price on MoveLoop.',
      });
      return;
    }

    const res = createListing({
      name,
      category,
      description,
      originalPrice: orig,
      resalePrice: resale,
      condition,
      pickupLocation,
      availabilityDate,
      imageUrl,
    });

    setFeedbackMsg({ ok: res.ok, text: res.message });

    if (res.ok) {
      setName('');
      setDescription('');
      setOriginalPrice('');
      setResalePrice('');
      setImageUrl(undefined);
    }
  };

  const startEdit = (product: Product) => {
    setEditError(null);
    setEditingProduct(product);
    setEditName(product.name);
    setEditResalePrice(String(product.resalePrice));
    setEditCondition(product.condition);
    setEditPickup(product.pickupLocation);
    setEditDescription(product.description);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const price = Number(editResalePrice);
    if (!editName.trim() || !editPickup.trim() || Number.isNaN(price) || price <= 0) {
      setEditError('Please provide a valid product name, pickup location, and positive resale price.');
      return;
    }
    if (price > editingProduct.originalPrice) {
      setEditError(
        `Resale price cannot exceed the original purchase price (${formatINR(editingProduct.originalPrice)}).`,
      );
      return;
    }

    const res = updateListing(editingProduct.id, {
      name: editName,
      resalePrice: price,
      condition: editCondition,
      pickupLocation: editPickup,
      description: editDescription,
    });
    setFeedbackMsg({ ok: res.ok, text: res.message });
    setEditingProduct(null);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#164B3E]">
            Seller Studio · Instant Publish for Approved Campus Profiles
          </p>
          <h1 className="font-display text-3xl font-bold text-[#122620] mt-1">
            Sell an Item to Incoming Students
          </h1>
          <p className="text-sm text-[#3B5249] mt-1">
            List pre-owned furniture, electronics, books, or cycles for local handover in Selaqui.
          </p>
        </div>

        {activeStudent ? (
          <div className="bg-white border border-[#164B3E]/15 rounded-xl px-4 py-2.5 text-xs text-[#2A4038]">
            Active Profile: <strong>{activeStudent.fullName}</strong> · Status:{' '}
            <span
              className={`font-semibold ${
                isApproved ? 'text-[#164B3E]' : 'text-amber-700'
              }`}
            >
              {activeStudent.verificationStatus}
            </span>
          </div>
        ) : null}
      </div>

      {!isApproved ? (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-amber-950">
                Verification Required Before Publishing Listings
              </h2>
              <p className="text-sm text-amber-900">
                Only <strong>Approved</strong> student profiles may publish items to the marketplace.
                Your active profile ({activeStudent?.fullName || 'None'}) currently has status:{' '}
                <strong>{activeStudent?.verificationStatus || 'Unregistered'}</strong>.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="px-4 py-2 rounded-lg bg-white border border-amber-400 text-xs font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
            >
              Switch / Register Profile
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 rounded-lg bg-[#164B3E] text-xs font-semibold text-white hover:bg-[#0F372D] cursor-pointer"
            >
              Approve in Founder Panel
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Listing Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#164B3E]/12 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-display text-xl font-bold text-[#122620]">Create New Listing</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="sell-name" className="block text-sm font-medium text-[#122620] mb-1">
                Product Name *
              </label>
              <input
                id="sell-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Nilkamal Study Table & Chair Set"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620]"
              />
            </div>

            <div>
              <label htmlFor="sell-cat" className="block text-sm font-medium text-[#122620] mb-1">
                Category *
              </label>
              <select
                id="sell-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620] bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sell-cond" className="block text-sm font-medium text-[#122620] mb-1">
                Condition *
              </label>
              <select
                id="sell-cond"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ProductCondition)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620] bg-white"
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sell-orig" className="block text-sm font-medium text-[#122620] mb-1">
                Original Purchase Price (₹) *
              </label>
              <input
                id="sell-orig"
                type="number"
                min="1"
                required
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="4500"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620] tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="sell-resale" className="block text-sm font-medium text-[#122620] mb-1">
                Expected Resale Price (₹) *
              </label>
              <input
                id="sell-resale"
                type="number"
                min="1"
                required
                value={resalePrice}
                onChange={(e) => setResalePrice(e.target.value)}
                placeholder="1900"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620] tabular-nums"
              />
            </div>

            {previewSavings > 0 ? (
              <div className="sm:col-span-2 bg-[#DCE9DF]/50 rounded-lg px-4 py-2.5 text-xs text-[#164B3E] flex flex-wrap justify-between gap-2">
                <span>
                  Buyer Savings Preview: <strong>{previewSavings}% off</strong>
                </span>
                <span className="tabular-nums">
                  Simulated 8% Platform Fee:{' '}
                  <strong>{formatINR(Number(resalePrice) * 0.08)}</strong> · Estimated Seller
                  Net: <strong>{formatINR(Number(resalePrice) * 0.92)}</strong>
                </span>
              </div>
            ) : null}

            <div>
              <label htmlFor="sell-pickup" className="block text-sm font-medium text-[#122620] mb-1">
                Pickup Location (Selaqui) *
              </label>
              <input
                id="sell-pickup"
                type="text"
                required
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="e.g., DBS Gate 2 / Selaqui PG Road"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620]"
              />
            </div>

            <div>
              <label htmlFor="sell-date" className="block text-sm font-medium text-[#122620] mb-1">
                Availability Date *
              </label>
              <input
                id="sell-date"
                type="date"
                required
                value={availabilityDate}
                onChange={(e) => setAvailabilityDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="sell-desc" className="block text-sm font-medium text-[#122620] mb-1">
                Product Description *
              </label>
              <textarea
                id="sell-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe age, condition, dimensions, or accessories included..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm text-[#122620]"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <label className="block text-sm font-medium text-[#122620]">
                Product Image Upload (Optional — defaults to category studio visual)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#164B3E]/20 bg-[#F6F7F1] text-xs font-semibold text-[#164B3E] hover:bg-[#DCE9DF]/60 cursor-pointer">
                  <ImagePlus className="w-4 h-4" />
                  <span>{uploading ? 'Processing...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
                {imageUrl ? (
                  <div className="flex items-center gap-2">
                    <img
                      src={imageUrl}
                      alt="Uploaded listing preview"
                      className="w-12 h-12 rounded-lg object-cover border border-[#164B3E]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl(undefined)}
                      className="text-xs text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {feedbackMsg ? (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                feedbackMsg.ok
                  ? 'bg-[#DCE9DF]/60 border-[#164B3E]/25 text-[#164B3E]'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {feedbackMsg.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{feedbackMsg.text}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!isApproved}
            className={`w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-semibold transition-colors ${
              isApproved
                ? 'bg-[#164B3E] text-white hover:bg-[#0F372D] cursor-pointer'
                : 'bg-[#DCE9DF] text-[#5F746B] cursor-not-allowed'
            }`}
          >
            Publish Listing to Marketplace
          </button>
        </form>

        {/* My Listings Management */}
        <div className="lg:col-span-5 bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#122620]">
              My Active &amp; Past Listings
            </h2>
            <span className="text-xs font-mono text-[#5F746B] tabular-nums">
              {myListings.length} items
            </span>
          </div>

          {myListings.length === 0 ? (
            <div className="py-10 text-center space-y-2 border border-dashed border-[#164B3E]/20 rounded-xl px-4">
              <p className="text-sm font-semibold text-[#122620]">No listings yet for this profile</p>
              <p className="text-xs text-[#5F746B]">
                Publish your first item using the form, or switch to Rhea Bisht / Kabir Malhotra in
                Student Profile to manage seeded listings.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {myListings.map((item) => (
                <div
                  key={item.id}
                  className="border border-[#164B3E]/12 rounded-xl p-3.5 flex gap-3.5 items-start"
                >
                  <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-[#EEF3ED]">
                    <ProductVisual
                      imageUrl={item.imageUrl}
                      visualKey={item.visualKey}
                      category={item.category}
                      alt={item.name}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-xs text-[#5F746B]">
                      {item.category} ·{' '}
                      <span className="font-semibold text-[#164B3E]">{item.availability}</span>
                    </p>
                    <p className="font-display text-sm font-semibold text-[#122620] truncate">
                      {item.name}
                    </p>
                    <p className="text-sm font-bold text-[#164B3E] tabular-nums">
                      {formatINR(item.resalePrice)}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#164B3E]/20 text-xs font-medium text-[#164B3E] hover:bg-[#DCE9DF]/40 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      {item.availability === 'Available' ? (
                        <button
                          type="button"
                          onClick={() => {
                            const res = markListingSold(item.id);
                            setFeedbackMsg({ ok: res.ok, text: res.message });
                          }}
                          className="px-2.5 py-1 rounded-md bg-[#DCE9DF]/70 text-xs font-medium text-[#164B3E] hover:bg-[#DCE9DF] cursor-pointer"
                        >
                          Mark Sold
                        </button>
                      ) : null}
                      {item.availability !== 'Reserved' ? (
                        <button
                          type="button"
                          onClick={() => {
                            const res = deleteListing(item.id);
                            setFeedbackMsg({ ok: res.ok, text: res.message });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Listing Modal */}
      {editingProduct ? (
        <div
          className="fixed inset-0 z-50 bg-[#0F372D]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingProduct(null)}
        >
          <form
            onSubmit={saveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-[#164B3E]/15"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#122620]">Edit Listing</h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center hover:bg-[#DCE9DF]/50 cursor-pointer"
                aria-label="Close edit listing modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {editError ? (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {editError}
              </div>
            ) : null}
            <div>
              <label className="block text-xs font-medium text-[#5F746B] mb-1">Product Name</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#5F746B] mb-1">
                  Resale Price (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={editResalePrice}
                  onChange={(e) => setEditResalePrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5F746B] mb-1">Condition</label>
                <select
                  value={editCondition}
                  onChange={(e) => setEditCondition(e.target.value as ProductCondition)}
                  className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm bg-white"
                >
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5F746B] mb-1">
                Pickup Location
              </label>
              <input
                type="text"
                required
                value={editPickup}
                onChange={(e) => setEditPickup(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5F746B] mb-1">Description</label>
              <textarea
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#164B3E]/20 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 rounded-lg border border-[#164B3E]/20 text-xs font-semibold text-[#164B3E] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#164B3E] text-white text-xs font-semibold hover:bg-[#0F372D] cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
};

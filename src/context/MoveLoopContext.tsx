import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialSeedState } from '../data/seedData';
import {
  AccommodationType,
  CustomerFeedback,
  HandoverMethod,
  MoveLoopState,
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  ProductCondition,
  ProductVisualKey,
  RoomBundle,
  StudentProfile,
  UserRolePreference,
  VerificationStatus,
} from '../types/moveloop';
import {
  BUSINESS_ASSUMPTIONS,
  calculateCommission,
  calculateOrderContribution,
  DashboardMetrics,
  computeDashboardMetrics,
  generateOrderReference,
} from '../utils/economics';

const STORAGE_KEY = 'moveloop_academic_prototype_v1';

export interface ActionResult {
  ok: boolean;
  message: string;
  data?: OrderRecord | Product | StudentProfile;
}

interface RegisterStudentPayload {
  fullName: string;
  email: string;
  enrollmentNumber: string;
  programme: string;
  academicYear: string;
  accommodationType: AccommodationType;
  preference: UserRolePreference;
}

interface CreateListingPayload {
  name: string;
  category: ProductCategory;
  description: string;
  originalPrice: number;
  resalePrice: number;
  condition: ProductCondition;
  pickupLocation: string;
  availabilityDate: string;
  imageUrl?: string;
  visualKey?: ProductVisualKey;
}

interface ReservePayload {
  handoverMethod: HandoverMethod;
  handoverDate: string;
  notes?: string;
}

interface SubmitFeedbackPayload {
  orderId: string;
  overallRating: number;
  qualityRating: number;
  affordabilityRating: number;
  convenienceRating: number;
  wouldRecommend: 'Yes' | 'Maybe' | 'No';
  writtenFeedback: string;
}

interface MoveLoopContextValue {
  state: MoveLoopState;
  activeStudent: StudentProfile | null;
  metrics: DashboardMetrics;
  isBundleAvailable: (bundle: RoomBundle) => { available: boolean; reason?: string };
  setActiveStudent: (studentId: string) => void;
  registerStudent: (payload: RegisterStudentPayload) => ActionResult;
  updateStudentVerification: (studentId: string, status: VerificationStatus) => void;
  createListing: (payload: CreateListingPayload) => ActionResult;
  updateListing: (productId: string, updates: Partial<CreateListingPayload>) => ActionResult;
  deleteListing: (productId: string) => ActionResult;
  markListingSold: (productId: string) => ActionResult;
  reserveProduct: (productId: string, payload: ReservePayload) => ActionResult;
  reserveBundle: (bundleId: string, payload: ReservePayload) => ActionResult;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => ActionResult;
  submitFeedback: (payload: SubmitFeedbackPayload) => ActionResult;
  resetDemoData: () => void;
}

const MoveLoopContext = createContext<MoveLoopContextValue | null>(null);

function loadStateFromStorage(): MoveLoopState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSeedState();
    const parsed = JSON.parse(raw) as MoveLoopState;
    if (
      !parsed ||
      !Array.isArray(parsed.students) ||
      !Array.isArray(parsed.products) ||
      !Array.isArray(parsed.bundles) ||
      !Array.isArray(parsed.orders) ||
      !Array.isArray(parsed.feedbacks)
    ) {
      return createInitialSeedState();
    }
    return parsed;
  } catch {
    return createInitialSeedState();
  }
}

export function MoveLoopProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MoveLoopState>(() => loadStateFromStorage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly without crashing UI
    }
  }, [state]);

  const activeStudent = useMemo(
    () => state.students.find((s) => s.id === state.activeStudentId) || state.students[0] || null,
    [state.students, state.activeStudentId],
  );

  const metrics = useMemo(() => computeDashboardMetrics(state), [state]);

  const isBundleAvailable = (bundle: RoomBundle): { available: boolean; reason?: string } => {
    const activeBundleOrder = state.orders.find(
      (o) =>
        o.itemType === 'bundle' &&
        o.itemId === bundle.id &&
        o.status !== 'Cancelled',
    );
    if (activeBundleOrder) {
      return {
        available: false,
        reason: `Reserved under order ${activeBundleOrder.referenceNumber}`,
      };
    }

    const unavailableLinked = bundle.linkedProductIds
      .map((pid) => state.products.find((p) => p.id === pid))
      .filter((p) => !p || p.availability !== 'Available');

    if (unavailableLinked.length > 0) {
      const names = unavailableLinked.map((p) => (p ? p.name : 'Linked item')).slice(0, 2).join(', ');
      return {
        available: false,
        reason: `Linked item unavailable (${names})`,
      };
    }

    return { available: true };
  };

  const setActiveStudent = (studentId: string) => {
    setState((prev) => ({
      ...prev,
      activeStudentId: studentId,
    }));
  };

  const registerStudent = (payload: RegisterStudentPayload): ActionResult => {
    const duplicateEmail = state.students.some(
      (s) => s.email.toLowerCase() === payload.email.trim().toLowerCase(),
    );
    if (duplicateEmail) {
      return { ok: false, message: 'A student profile with this university email already exists.' };
    }
    const duplicateEnrollment = state.students.some(
      (s) => s.enrollmentNumber.toUpperCase() === payload.enrollmentNumber.trim().toUpperCase(),
    );
    if (duplicateEnrollment) {
      return { ok: false, message: 'This enrollment number is already registered in MoveLoop.' };
    }

    const newStudent: StudentProfile = {
      id: `stu-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      enrollmentNumber: payload.enrollmentNumber.trim().toUpperCase(),
      programme: payload.programme.trim(),
      academicYear: payload.academicYear,
      accommodationType: payload.accommodationType,
      preference: payload.preference,
      verificationStatus: 'Pending',
      registeredAt: new Date().toISOString(),
      isDemoSeed: false,
    };

    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      activeStudentId: newStudent.id,
    }));

    return {
      ok: true,
      message:
        'Profile registered with Pending Verification status. Approve it in the Founder Dashboard to publish listings or reserve items.',
      data: newStudent,
    };
  };

  const updateStudentVerification = (studentId: string, status: VerificationStatus) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, verificationStatus: status } : s,
      ),
    }));
  };

  const createListing = (payload: CreateListingPayload): ActionResult => {
    if (!activeStudent) {
      return { ok: false, message: 'Please register or select a student profile first.' };
    }
    if (activeStudent.verificationStatus !== 'Approved') {
      return {
        ok: false,
        message: `Only Approved students can publish listings. Your current status is "${activeStudent.verificationStatus}".`,
      };
    }

    const categoryDefaultVisual: Record<ProductCategory, ProductVisualKey> = {
      Furniture: 'desk',
      Electronics: 'lamp',
      'Academic materials': 'textbooks',
      'Kitchen essentials': 'cooker',
      Bicycles: 'bicycle_green',
      'Daily living essentials': 'drying_stand',
      'Storage and organisation': 'storage_crates',
    };

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: payload.name.trim(),
      category: payload.category,
      description: payload.description.trim(),
      originalPrice: Number(payload.originalPrice),
      resalePrice: Number(payload.resalePrice),
      condition: payload.condition,
      sellerId: activeStudent.id,
      sellerName: activeStudent.fullName,
      sellerProgramme: `${activeStudent.programme.split('(')[0].trim()} · ${activeStudent.academicYear}`,
      pickupLocation: payload.pickupLocation.trim(),
      availabilityDate: payload.availabilityDate,
      availability: 'Available',
      imageUrl: payload.imageUrl || undefined,
      visualKey: payload.visualKey || categoryDefaultVisual[payload.category],
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
    }));

    return {
      ok: true,
      message: 'Listing published directly to the MoveLoop marketplace.',
      data: newProduct,
    };
  };

  const updateListing = (productId: string, updates: Partial<CreateListingPayload>): ActionResult => {
    const target = state.products.find((p) => p.id === productId);
    if (!target) {
      return { ok: false, message: 'Product listing not found.' };
    }
    if (!activeStudent || target.sellerId !== activeStudent.id) {
      return { ok: false, message: 'Only the seller of this listing can edit it.' };
    }

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              name: updates.name !== undefined ? updates.name.trim() : p.name,
              category: updates.category ?? p.category,
              description: updates.description !== undefined ? updates.description.trim() : p.description,
              originalPrice: updates.originalPrice !== undefined ? Number(updates.originalPrice) : p.originalPrice,
              resalePrice: updates.resalePrice !== undefined ? Number(updates.resalePrice) : p.resalePrice,
              condition: updates.condition ?? p.condition,
              pickupLocation: updates.pickupLocation !== undefined ? updates.pickupLocation.trim() : p.pickupLocation,
              availabilityDate: updates.availabilityDate ?? p.availabilityDate,
              imageUrl: updates.imageUrl !== undefined ? updates.imageUrl : p.imageUrl,
            }
          : p,
      ),
    }));

    return { ok: true, message: 'Listing updated successfully.' };
  };

  const deleteListing = (productId: string): ActionResult => {
    const target = state.products.find((p) => p.id === productId);
    if (!target) {
      return { ok: false, message: 'Listing not found.' };
    }
    if (!activeStudent || target.sellerId !== activeStudent.id) {
      return { ok: false, message: 'Only the seller of this listing can delete it.' };
    }
    if (target.availability === 'Reserved') {
      return { ok: false, message: 'Cannot delete a listing with an active reservation.' };
    }
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
    return { ok: true, message: 'Listing removed from marketplace.' };
  };

  const markListingSold = (productId: string): ActionResult => {
    const target = state.products.find((p) => p.id === productId);
    if (!target) {
      return { ok: false, message: 'Listing not found.' };
    }
    if (!activeStudent || target.sellerId !== activeStudent.id) {
      return { ok: false, message: 'Only the seller of this listing can update its status.' };
    }
    if (target.availability === 'Reserved') {
      return {
        ok: false,
        message: 'This item is currently Reserved. Complete or cancel its order in My Orders.',
      };
    }
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, availability: 'Sold' } : p,
      ),
    }));
    return { ok: true, message: `"${target.name}" marked as Sold.` };
  };

  const reserveProduct = (productId: string, payload: ReservePayload): ActionResult => {
    if (!activeStudent) {
      return { ok: false, message: 'Please select or register a student profile first.' };
    }
    if (activeStudent.verificationStatus !== 'Approved') {
      return {
        ok: false,
        message: `Reservation blocked: only Approved students can reserve items. Current status: ${activeStudent.verificationStatus}.`,
      };
    }

    const product = state.products.find((p) => p.id === productId);
    if (!product) {
      return { ok: false, message: 'Selected product was not found.' };
    }
    if (product.availability !== 'Available') {
      return {
        ok: false,
        message: `This item is currently ${product.availability} and cannot be reserved twice.`,
      };
    }
    if (product.sellerId === activeStudent.id) {
      return {
        ok: false,
        message: 'You cannot reserve your own listing. Switch to another Approved buyer profile to test this order.',
      };
    }

    const refNum = generateOrderReference(state.orders);
    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      referenceNumber: refNum,
      itemType: 'product',
      itemId: product.id,
      itemName: product.name,
      itemCategory: product.category,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      buyerId: activeStudent.id,
      buyerName: activeStudent.fullName,
      buyerEnrollment: activeStudent.enrollmentNumber,
      transactionValue: product.resalePrice,
      commissionRate: BUSINESS_ASSUMPTIONS.commissionRate,
      commissionAmount: calculateCommission(product.resalePrice),
      variableCost: BUSINESS_ASSUMPTIONS.variableCostPerCompletedTx,
      contributionMargin: calculateOrderContribution(product.resalePrice),
      handoverMethod: payload.handoverMethod,
      handoverDate: payload.handoverDate,
      pickupLocation: product.pickupLocation,
      status: 'Reserved',
      createdAt: new Date().toISOString(),
      notes: payload.notes,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      products: prev.products.map((p) =>
        p.id === product.id
          ? { ...p, availability: 'Reserved', reservedOrderId: newOrder.id }
          : p,
      ),
    }));

    return {
      ok: true,
      message: `Reservation confirmed! Order Reference: ${refNum}`,
      data: newOrder,
    };
  };

  const reserveBundle = (bundleId: string, payload: ReservePayload): ActionResult => {
    if (!activeStudent) {
      return { ok: false, message: 'Please select or register a student profile first.' };
    }
    if (activeStudent.verificationStatus !== 'Approved') {
      return {
        ok: false,
        message: `Reservation blocked: only Approved students can reserve room bundles. Current status: ${activeStudent.verificationStatus}.`,
      };
    }

    const bundle = state.bundles.find((b) => b.id === bundleId);
    if (!bundle) {
      return { ok: false, message: 'Room bundle not found.' };
    }

    const availabilityCheck = isBundleAvailable(bundle);
    if (!availabilityCheck.available) {
      return {
        ok: false,
        message: availabilityCheck.reason || 'This bundle or its underlying inventory is already reserved.',
      };
    }

    const refNum = generateOrderReference(state.orders);
    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      referenceNumber: refNum,
      itemType: 'bundle',
      itemId: bundle.id,
      itemName: bundle.name,
      itemCategory: 'Room Bundle',
      sellerId: 'stu-03',
      sellerName: 'MoveLoop Bundle Desk (Selaqui)',
      buyerId: activeStudent.id,
      buyerName: activeStudent.fullName,
      buyerEnrollment: activeStudent.enrollmentNumber,
      transactionValue: bundle.bundlePrice,
      commissionRate: BUSINESS_ASSUMPTIONS.commissionRate,
      commissionAmount: calculateCommission(bundle.bundlePrice),
      variableCost: BUSINESS_ASSUMPTIONS.variableCostPerCompletedTx,
      contributionMargin: calculateOrderContribution(bundle.bundlePrice),
      handoverMethod: payload.handoverMethod,
      handoverDate: payload.handoverDate,
      pickupLocation: bundle.pickupLocation,
      status: 'Reserved',
      createdAt: new Date().toISOString(),
      notes: payload.notes,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      products: prev.products.map((p) =>
        bundle.linkedProductIds.includes(p.id)
          ? {
              ...p,
              availability: 'Reserved',
              reservedOrderId: newOrder.id,
              bundleLockId: bundle.id,
            }
          : p,
      ),
    }));

    return {
      ok: true,
      message: `Room bundle reserved! Linked inventory locked under ${refNum}.`,
      data: newOrder,
    };
  };

  const advanceOrderStatus = (orderId: string, nextStatus: OrderStatus): ActionResult => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) {
      return { ok: false, message: 'Order record not found.' };
    }
    if (order.status === 'Completed' || order.status === 'Cancelled') {
      return { ok: false, message: `Order is already ${order.status}.` };
    }

    const nowIso = new Date().toISOString();

    setState((prev) => {
      const updatedOrders = prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: nextStatus,
              completedAt: nextStatus === 'Completed' ? nowIso : o.completedAt,
            }
          : o,
      );

      let updatedProducts = prev.products;

      if (nextStatus === 'Completed') {
        if (order.itemType === 'product') {
          updatedProducts = prev.products.map((p) =>
            p.id === order.itemId ? { ...p, availability: 'Sold' } : p,
          );
        } else {
          const bundle = prev.bundles.find((b) => b.id === order.itemId);
          if (bundle) {
            updatedProducts = prev.products.map((p) =>
              bundle.linkedProductIds.includes(p.id) ? { ...p, availability: 'Sold' } : p,
            );
          }
        }
      } else if (nextStatus === 'Cancelled') {
        if (order.itemType === 'product') {
          updatedProducts = prev.products.map((p) =>
            p.id === order.itemId && p.reservedOrderId === order.id
              ? { ...p, availability: 'Available', reservedOrderId: undefined }
              : p,
          );
        } else {
          const bundle = prev.bundles.find((b) => b.id === order.itemId);
          if (bundle) {
            updatedProducts = prev.products.map((p) =>
              bundle.linkedProductIds.includes(p.id) && p.reservedOrderId === order.id
                ? {
                    ...p,
                    availability: 'Available',
                    reservedOrderId: undefined,
                    bundleLockId: undefined,
                  }
                : p,
            );
          }
        }
      }

      return {
        ...prev,
        orders: updatedOrders,
        products: updatedProducts,
      };
    });

    return {
      ok: true,
      message:
        nextStatus === 'Completed'
          ? `Simulated transaction completed for ${order.referenceNumber}. Commission & KPIs updated.`
          : nextStatus === 'Cancelled'
            ? `Order ${order.referenceNumber} cancelled and inventory released.`
            : `Order ${order.referenceNumber} updated to ${nextStatus}.`,
    };
  };

  const submitFeedback = (payload: SubmitFeedbackPayload): ActionResult => {
    const order = state.orders.find((o) => o.id === payload.orderId);
    if (!order) {
      return { ok: false, message: 'Order not found.' };
    }
    if (order.status !== 'Completed') {
      return { ok: false, message: 'Feedback can only be submitted after transaction completion.' };
    }
    const alreadySubmitted = state.feedbacks.some((f) => f.orderId === order.id);
    if (alreadySubmitted) {
      return { ok: false, message: 'Feedback has already been recorded for this order.' };
    }

    const fb: CustomerFeedback = {
      id: `fb-${Date.now()}`,
      orderId: order.id,
      orderReference: order.referenceNumber,
      itemName: order.itemName,
      studentId: order.buyerId,
      studentName: order.buyerName,
      overallRating: payload.overallRating,
      qualityRating: payload.qualityRating,
      affordabilityRating: payload.affordabilityRating,
      convenienceRating: payload.convenienceRating,
      wouldRecommend: payload.wouldRecommend,
      writtenFeedback: payload.writtenFeedback.trim(),
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      feedbacks: [fb, ...prev.feedbacks],
    }));

    return { ok: true, message: 'Thank you! Customer feedback recorded and reflected in analytics.' };
  };

  const resetDemoData = () => {
    const fresh = createInitialSeedState();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  };

  return (
    <MoveLoopContext.Provider
      value={{
        state,
        activeStudent,
        metrics,
        isBundleAvailable,
        setActiveStudent,
        registerStudent,
        updateStudentVerification,
        createListing,
        updateListing,
        deleteListing,
        markListingSold,
        reserveProduct,
        reserveBundle,
        advanceOrderStatus,
        submitFeedback,
        resetDemoData,
      }}
    >
      {children}
    </MoveLoopContext.Provider>
  );
}

export function useMoveLoop() {
  const ctx = useContext(MoveLoopContext);
  if (!ctx) throw new Error('useMoveLoop must be used inside MoveLoopProvider');
  return ctx;
}

import { MoveLoopState, OrderRecord } from '../types/moveloop';

export const BUSINESS_ASSUMPTIONS = {
  averageTargetTransactionValue: 2500,
  commissionRate: 0.08,
  variableCostPerCompletedTx: 50,
  monthlyFixedOperatingCost: 6000,
  baseMonthlyCustomerTarget: 50,
  mvpValidationTargetTransactions: 30,
  targetPilotDays: 30,
} as const;

export function formatINR(amount: number, forceDecimals = false): string {
  const rounded = Math.round(amount * 100) / 100;
  const hasFraction = Math.abs(rounded % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: forceDecimals || hasFraction ? 2 : 0,
    maximumFractionDigits: forceDecimals || hasFraction ? 2 : 0,
  }).format(rounded);
}

export function calculateSavingsPercent(originalPrice: number, resalePrice: number): number {
  if (originalPrice <= 0 || resalePrice >= originalPrice) return 0;
  return Math.round(((originalPrice - resalePrice) / originalPrice) * 100);
}

export function calculateCommission(transactionValue: number): number {
  return Number((transactionValue * BUSINESS_ASSUMPTIONS.commissionRate).toFixed(2));
}

export function calculateOrderContribution(transactionValue: number): number {
  return Number(
    (calculateCommission(transactionValue) - BUSINESS_ASSUMPTIONS.variableCostPerCompletedTx).toFixed(2),
  );
}

export interface DashboardMetrics {
  totalStudents: number;
  approvedStudents: number;
  pendingStudents: number;
  rejectedStudents: number;
  activeSellers: number;
  totalListings: number;
  availableProducts: number;
  reservedProducts: number;
  soldProducts: number;
  totalReservations: number;
  completedTransactions: number;
  cancelledTransactions: number;
  activePipelineOrders: number;
  grossMerchandiseValue: number;
  totalCommissionRevenue: number;
  totalVariableCosts: number;
  totalContributionMargin: number;
  contributionMarginPercent: number;
  estimatedOperatingResult: number;
  averageTransactionValue: number;
  mvpProgressPercent: number;
  mvpRemainingTransactions: number;
  breakEvenTransactionsAtTargetATV: number;
  averageSatisfaction: number;
  feedbackCount: number;
  recommendRatePercent: number;
}

export function computeDashboardMetrics(state: MoveLoopState): DashboardMetrics {
  const totalStudents = state.students.length;
  const approvedStudents = state.students.filter((s) => s.verificationStatus === 'Approved').length;
  const pendingStudents = state.students.filter((s) => s.verificationStatus === 'Pending').length;
  const rejectedStudents = state.students.filter((s) => s.verificationStatus === 'Rejected').length;

  const activeSellerIds = new Set(state.products.map((p) => p.sellerId));
  const activeSellers = activeSellerIds.size;

  const totalListings = state.products.length;
  const availableProducts = state.products.filter((p) => p.availability === 'Available').length;
  const reservedProducts = state.products.filter((p) => p.availability === 'Reserved').length;
  const soldProducts = state.products.filter((p) => p.availability === 'Sold').length;

  const totalReservations = state.orders.length;
  const completedOrders = state.orders.filter((o) => o.status === 'Completed');
  const cancelledOrders = state.orders.filter((o) => o.status === 'Cancelled');
  const activePipelineOrders = state.orders.filter(
    (o) => o.status === 'Reserved' || o.status === 'Confirmed' || o.status === 'Ready for Handover',
  ).length;

  const completedTransactions = completedOrders.length;
  const cancelledTransactions = cancelledOrders.length;

  const grossMerchandiseValue = Number(
    completedOrders.reduce((acc, o) => acc + o.transactionValue, 0).toFixed(2),
  );
  const totalCommissionRevenue = Number(
    (grossMerchandiseValue * BUSINESS_ASSUMPTIONS.commissionRate).toFixed(2),
  );
  const totalVariableCosts = Number(
    (completedTransactions * BUSINESS_ASSUMPTIONS.variableCostPerCompletedTx).toFixed(2),
  );
  const totalContributionMargin = Number(
    (totalCommissionRevenue - totalVariableCosts).toFixed(2),
  );
  const contributionMarginPercent =
    totalCommissionRevenue > 0
      ? Number(((totalContributionMargin / totalCommissionRevenue) * 100).toFixed(1))
      : 0;

  const estimatedOperatingResult = Number(
    (totalContributionMargin - BUSINESS_ASSUMPTIONS.monthlyFixedOperatingCost).toFixed(2),
  );

  const averageTransactionValue =
    completedTransactions > 0 ? Number((grossMerchandiseValue / completedTransactions).toFixed(2)) : 0;

  const mvpProgressPercent = Math.min(
    100,
    Math.round(
      (completedTransactions / BUSINESS_ASSUMPTIONS.mvpValidationTargetTransactions) * 100,
    ),
  );
  const mvpRemainingTransactions = Math.max(
    0,
    BUSINESS_ASSUMPTIONS.mvpValidationTargetTransactions - completedTransactions,
  );

  const targetContributionPerOrder = calculateOrderContribution(
    BUSINESS_ASSUMPTIONS.averageTargetTransactionValue,
  );
  const breakEvenTransactionsAtTargetATV = Math.ceil(
    BUSINESS_ASSUMPTIONS.monthlyFixedOperatingCost / targetContributionPerOrder,
  );

  const feedbackCount = state.feedbacks.length;
  const averageSatisfaction =
    feedbackCount > 0
      ? Number(
          (
            state.feedbacks.reduce((acc, f) => acc + f.overallRating, 0) / feedbackCount
          ).toFixed(2),
        )
      : 0;

  const recommendYes = state.feedbacks.filter((f) => f.wouldRecommend === 'Yes').length;
  const recommendRatePercent =
    feedbackCount > 0 ? Math.round((recommendYes / feedbackCount) * 100) : 0;

  return {
    totalStudents,
    approvedStudents,
    pendingStudents,
    rejectedStudents,
    activeSellers,
    totalListings,
    availableProducts,
    reservedProducts,
    soldProducts,
    totalReservations,
    completedTransactions,
    cancelledTransactions,
    activePipelineOrders,
    grossMerchandiseValue,
    totalCommissionRevenue,
    totalVariableCosts,
    totalContributionMargin,
    contributionMarginPercent,
    estimatedOperatingResult,
    averageTransactionValue,
    mvpProgressPercent,
    mvpRemainingTransactions,
    breakEvenTransactionsAtTargetATV,
    averageSatisfaction,
    feedbackCount,
    recommendRatePercent,
  };
}

export function isValidUniversityEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  const basicRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!basicRegex.test(trimmed)) return false;
  const domain = trimmed.split('@')[1] || '';
  return (
    domain.includes('dbs') ||
    domain.includes('dgu') ||
    domain.endsWith('.edu') ||
    domain.endsWith('.edu.in') ||
    domain.endsWith('.ac.in')
  );
}

export function generateOrderReference(existingOrders: OrderRecord[]): string {
  const maxSuffix = existingOrders.reduce((max, o) => {
    const parts = o.referenceNumber.split('-');
    const num = Number(parts[parts.length - 1]);
    return Number.isFinite(num) && num > max ? num : max;
  }, 1042);
  return `ML-2026-${maxSuffix + 1}`;
}

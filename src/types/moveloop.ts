export type NavPage =
  | 'home'
  | 'marketplace'
  | 'bundles'
  | 'sell'
  | 'orders'
  | 'profile'
  | 'dashboard'
  | 'about';

export type VerificationStatus = 'Pending' | 'Approved' | 'Rejected';

export type UserRolePreference = 'Buyer' | 'Seller' | 'Both';

export type AccommodationType =
  | 'PG / Shared Flat (Selaqui)'
  | 'University Hostel'
  | 'Rented Studio / 1BHK'
  | 'Day Scholar';

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  enrollmentNumber: string;
  programme: string;
  academicYear: string;
  accommodationType: AccommodationType;
  preference: UserRolePreference;
  verificationStatus: VerificationStatus;
  registeredAt: string;
  isDemoSeed?: boolean;
}

export type ProductCategory =
  | 'Furniture'
  | 'Electronics'
  | 'Academic materials'
  | 'Kitchen essentials'
  | 'Bicycles'
  | 'Daily living essentials'
  | 'Storage and organisation';

export type ProductCondition = 'Like New' | 'Gently Used' | 'Good' | 'Fair';

export type ProductAvailability = 'Available' | 'Reserved' | 'Sold';

export type ProductVisualKey =
  | 'desk'
  | 'chair'
  | 'bookshelf'
  | 'mattress'
  | 'lamp'
  | 'induction'
  | 'kettle'
  | 'fan'
  | 'extension'
  | 'textbooks'
  | 'calculator'
  | 'organizer'
  | 'cooker'
  | 'tiffin'
  | 'dinnerware'
  | 'bicycle_green'
  | 'bicycle_sport'
  | 'drying_stand'
  | 'yoga_mat'
  | 'guitar'
  | 'shoe_rack'
  | 'storage_crates'
  | 'generic';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  originalPrice: number;
  resalePrice: number;
  condition: ProductCondition;
  sellerId: string;
  sellerName: string;
  sellerProgramme: string;
  pickupLocation: string;
  availabilityDate: string;
  availability: ProductAvailability;
  imageUrl?: string;
  visualKey: ProductVisualKey;
  createdAt: string;
  reservedOrderId?: string;
  bundleLockId?: string;
}

export interface RoomBundle {
  id: string;
  name: string;
  subtitle: string;
  bundlePrice: number;
  illustrativeOriginalPrice: number;
  imageUrl: string;
  description: string;
  includedItems: string[];
  linkedProductIds: string[];
  targetAudience: string;
  pickupLocation: string;
}

export type OrderStatus =
  | 'Reserved'
  | 'Confirmed'
  | 'Ready for Handover'
  | 'Completed'
  | 'Cancelled';

export type HandoverMethod = 'Self-Pickup (Selaqui)' | 'Local Delivery (Selaqui)';

export interface OrderRecord {
  id: string;
  referenceNumber: string;
  itemType: 'product' | 'bundle';
  itemId: string;
  itemName: string;
  itemCategory: string;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  buyerEnrollment: string;
  transactionValue: number;
  commissionRate: number;
  commissionAmount: number;
  variableCost: number;
  contributionMargin: number;
  handoverMethod: HandoverMethod;
  handoverDate: string;
  pickupLocation: string;
  status: OrderStatus;
  createdAt: string;
  completedAt?: string;
  notes?: string;
}

export interface CustomerFeedback {
  id: string;
  orderId: string;
  orderReference: string;
  itemName: string;
  studentId: string;
  studentName: string;
  overallRating: number;
  qualityRating: number;
  affordabilityRating: number;
  convenienceRating: number;
  wouldRecommend: 'Yes' | 'Maybe' | 'No';
  writtenFeedback: string;
  createdAt: string;
}

export interface MoveLoopState {
  students: StudentProfile[];
  activeStudentId: string;
  products: Product[];
  bundles: RoomBundle[];
  orders: OrderRecord[];
  feedbacks: CustomerFeedback[];
}

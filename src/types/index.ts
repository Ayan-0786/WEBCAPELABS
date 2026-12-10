import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'client' | 'admin';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAYMENT_IN_PROCESS'
  | 'CONFIRMED'
  | 'REJECTED';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber: string;
  role: UserRole;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface WebsitePackage {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  features: string[];
  startingPrice: number;
  deliveryEstimate: string;
  idealFor: string;
  sortOrder: number;
  imageUrl?: string;
  deliverableSpecs?: {
    pages: string;
    revisions: string;
    cms: string;
    seoLevel: string;
    supportWindow: string;
  };
}

export interface FeatureAddon {
  id: string;
  label: string;
  description: string;
  price: number;
}

export interface ProjectDetails {
  brandName: string;
  industry: string;
  features: string[];
  referenceNotes: string;
  targetTimeline: string;
  budgetRange: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  websiteType: string;
  packageSlug: string;
  projectDetails: ProjectDetails;
  amount: number;
  upiReference: string;
  paymentVerified: boolean;
  status: OrderStatus;
  adminNotes: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

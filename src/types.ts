export enum SecurityLevel {
  NORMAL = 'عادي',
  IMPORTANT = 'هام',
  SECRET = 'سري',
  TOP_SECRET = 'سري للغاية',
}

export type PriorityLevel = 'normal' | 'urgent';

export interface TrackingUpdate {
  id: string;
  date: string;
  action: 'reply' | 'attachment' | 'status_change' | 'view';
  user: string;
  details: string;
}

export interface PrintSettings {
  showBarcode: boolean;
  showQRCode: boolean;
  showStamp: boolean;
  showSignature: boolean;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  stampImage?: string;
  signatureImage?: string;
}

export interface DocumentData {
  id: string;
  referenceNumber: string;
  subject: string;
  date: string;
  from: string;
  to: string;
  type: 'incoming' | 'outgoing';
  security: SecurityLevel;
  priority: PriorityLevel;
  status: 'active' | 'archived' | 'pending';
  hasDigitalSignature: boolean;
  recipientsHeader?: string;
  attachmentCount?: number;
  attachmentName?: string;
  isTracked?: boolean;
  trackingHistory?: TrackingUpdate[];
  keywords?: string[];
  content?: string;
  ccRecipients?: string[];
  ocrText?: string;
  relatedDocumentId?: string;
  printSettings?: PrintSettings;
}

export type UnitType = 'ديوان المعهد' | 'إدارة' | 'مكتب' | 'لجنة' | 'قسم' | 'وحدة' | 'فرع';

export interface AdminUnit {
  id: string;
  name: string;
  code: string;
  type: UnitType;
  managerId?: string;
  parentId?: string;
}

export type UserRole = 'admin' | 'manager' | 'employee';

export interface Employee {
  id: string;
  name: string;
  role: UserRole;
  roleTitle: string;
  department: string;
  departmentId: string;
  email: string;
  username: string;
  status: 'active' | 'inactive';
}

export interface CorrespondenceRule {
  id: string;
  fromType: UnitType | 'All';
  toType: UnitType | 'All';
  description: string;
  allowed: boolean;
}

export interface TarasolConfig {
  verticalCorrespondence: boolean;
  horizontalCorrespondence: boolean;
  defaultPrintSettings: PrintSettings;
}

export type AppTab = 'dashboard' | 'correspondence' | 'archive' | 'supervision' | 'settings';

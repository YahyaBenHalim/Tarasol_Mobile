import {
  SecurityLevel,
  type AdminUnit,
  type CorrespondenceRule,
  type DocumentData,
  type Employee,
  type TarasolConfig,
} from '../types';
import {
  deleteRuleFromHosting,
  pushDocumentToHosting,
  pushRuleToHosting,
  pushSettingsToHosting,
  syncBootstrapFromHosting,
} from './apiClient';

const KEYS = {
  DOCS: 'tarasol_mobile_documents_v1',
  UNITS: 'tarasol_mobile_units_v1',
  EMPLOYEES: 'tarasol_mobile_employees_v1',
  RULES: 'tarasol_mobile_rules_v1',
  CONFIG: 'tarasol_mobile_config_v1',
  COUNTER: 'tarasol_mobile_counter_v1',
  SESSION: 'tarasol_mobile_session_v1',
};

export const MANUAL_FAQ = [
  {
    q: 'ما هي مكونات الرقم الإشاري؟',
    a: 'يتكون الرقم الإشاري من اليسار إلى اليمين من: رمز الإدارة (3 أرقام) - رمز القسم (رقمان) - رمز المصدر (رقمان) - العداد التسلسلي (4 أرقام) - السنة (رقمان) - رمز الجهة الوجهة (3 أرقام). مثال: 102-04-00-0045-26-201.',
  },
  {
    q: 'ما هي مدد حفظ الوثائق في الأرشيف؟',
    a: 'مدد الحفظ ثلاث فئات: 1) أرشيف نشط: من 1 إلى 3 سنوات داخل الوحدة الإدارية. 2) أرشيف وسيط: يُرحّل للأرشيف المركزي. 3) أرشيف دائم: للوثائق التاريخية والقانونية والقرارات السيادية.',
  },
  {
    q: 'ما هي درجات السرية وشروط التعامل معها؟',
    a: 'تنقسم درجات السرية إلى: عادي، هام، سري، وسري للغاية. يُمنع منعاً باتاً تصوير أو نسخ الوثائق المصنفة «سري للغاية» وتخضع لتتبع تدقيقي كامل.',
  },
  {
    q: 'كيف يتم اعتماد الخطاب وإدراج الختم؟',
    a: 'عند الضغط على «اعتماد وحفظ» يولّد النظام الرقم الإشاري آلياً ويدرج الباركود ورمز QR للتحقق والتوقيع والختم الإلكتروني وفق إعدادات الطباعة المعتمدة للوحدة.',
  },
  {
    q: 'ما هي بنية الأرشفة المعتمدة؟',
    a: 'التسلسل الهرمي المعتمد في دليل الإجراءات هو: الأرشيف العام > السنة المالية > الكيان الإداري > (صادر / وارد) > (داخلي / خارجي).',
  },
];

export const INITIAL_UNITS: AdminUnit[] = [
  { id: '1', name: 'إدارة الشؤون الإدارية والمالية', code: '102', type: 'إدارة', managerId: 'emp-001' },
  { id: '2', name: 'مكتب المراجعة الداخلية', code: '201', type: 'مكتب', managerId: 'emp-002' },
  { id: '3', name: 'لجنة التحول الرقمي', code: '501', type: 'لجنة' },
  { id: '4', name: 'قسم المحفوظات', code: '104', type: 'قسم', parentId: '1', managerId: 'emp-admin' },
  { id: '5', name: 'إدارة الموارد البشرية', code: '105', type: 'إدارة', managerId: 'emp-003' },
  { id: '6', name: 'مكتب المدير العام', code: '100', type: 'ديوان المعهد' },
  { id: '7', name: 'وزارة المالية', code: '500', type: 'إدارة' },
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp-admin',
    name: 'أحمد المحمد',
    role: 'admin',
    roleTitle: 'مدير قسم المحفوظات',
    department: 'قسم المحفوظات',
    departmentId: '4',
    email: 'ahmed@tarasol.ly',
    username: 'admin',
    status: 'active',
  },
  {
    id: 'emp-001',
    name: 'سعد العتيبي',
    role: 'manager',
    roleTitle: 'مدير الشؤون الإدارية والمالية',
    department: 'إدارة الشؤون الإدارية والمالية',
    departmentId: '1',
    email: 'saad@tarasol.ly',
    username: 'saad',
    status: 'active',
  },
  {
    id: 'emp-002',
    name: 'خالد العنزي',
    role: 'employee',
    roleTitle: 'مراجع داخلي أول',
    department: 'مكتب المراجعة الداخلية',
    departmentId: '2',
    email: 'khaled@tarasol.ly',
    username: 'khaled',
    status: 'active',
  },
  {
    id: 'emp-003',
    name: 'فيصل الحربي',
    role: 'manager',
    roleTitle: 'مدير الموارد البشرية',
    department: 'إدارة الموارد البشرية',
    departmentId: '5',
    email: 'faisal@tarasol.ly',
    username: 'faisal',
    status: 'active',
  },
];

export const INITIAL_RULES: CorrespondenceRule[] = [
  { id: 'r1', fromType: 'قسم', toType: 'إدارة', description: 'التراسل الرأسي (رفع المعاملات للإدارة المباشرة)', allowed: true },
  { id: 'r2', fromType: 'قسم', toType: 'مكتب', description: 'يمنع مخاطبة المكاتب العليا مباشرة دون موافقة مدير الإدارة', allowed: false },
  { id: 'r3', fromType: 'لجنة', toType: 'All', description: 'صلاحية التراسل المفتوح للجان الدائمة والمؤقتة', allowed: true },
  { id: 'r4', fromType: 'إدارة', toType: 'ديوان المعهد', description: 'رفع التقارير والقرارات لمكتب المدير العام', allowed: true },
];

export const INITIAL_DOCUMENTS: DocumentData[] = [
  {
    id: 'doc-1',
    referenceNumber: '105-02-00-0112-26-104',
    subject: 'تعميم إداري بشأن تنظيم مواعيد الدوام والإجازات السنوية',
    date: '2026-12-28',
    from: 'إدارة الموارد البشرية',
    to: 'كافة الإدارات',
    type: 'incoming',
    security: SecurityLevel.NORMAL,
    priority: 'normal',
    status: 'active',
    hasDigitalSignature: true,
    isTracked: true,
    keywords: ['تعميم', 'إجازات', 'الموارد البشرية'],
    recipientsHeader: 'السادة/ مدراء الإدارات ورؤساء الأقسام\nالمحترمون',
    content: '<p>السلام عليكم ورحمة الله وبركاته،،،</p><p>بناءً على توجيهات الإدارة العليا، نحيطكم علماً بضرورة رفع خطط الإجازات السنوية للربع الأول من العام الجديد قبل نهاية الأسبوع الجاري لضمان استمرارية سير العمل.</p><p>وتفضلوا بقبول فائق الاحترام والتقدير.</p>',
    ccRecipients: ['مكتب المدير العام', 'قسم المحفوظات'],
    trackingHistory: [
      { id: 't1', date: '2026-12-28 09:00', action: 'status_change', user: 'فيصل الحربي', details: 'اعتماد التعميم وإصداره إلكترونياً' },
      { id: 't2', date: '2026-12-28 10:15', action: 'view', user: 'أحمد المحمد', details: 'تم الاستلام والاطلاع في قسم المحفوظات' },
    ],
  },
  {
    id: 'doc-2',
    referenceNumber: '201-01-00-0089-26-104',
    subject: 'طلب موافاة ببيانات المراجعة المالية للربع الرابع — عاجل',
    date: '2026-12-30',
    from: 'مكتب المراجعة الداخلية',
    to: 'قسم المحفوظات',
    type: 'incoming',
    security: SecurityLevel.SECRET,
    priority: 'urgent',
    status: 'active',
    hasDigitalSignature: true,
    isTracked: true,
    attachmentCount: 2,
    attachmentName: 'كشف_المطابقة_الربع_الرابع.pdf',
    keywords: ['مراجعة', 'مالية', 'سري', 'تدقيق'],
    recipientsHeader: 'السيد/ رئيس قسم المحفوظات\nالمحترم',
    content: '<p>تحية طيبة وبعد،،،</p><p>يرجى التكرم بموافاتنا بكافة المستندات المؤيدة لعمليات الصرف والتعاقدات المنجزة خلال الربع الرابع، وذلك لاستكمال تقرير المراجعة الختامي في موعد أقصاه 48 ساعة.</p>',
    ccRecipients: ['إدارة الشؤون الإدارية والمالية'],
    trackingHistory: [
      { id: 't3', date: '2026-12-30 08:30', action: 'status_change', user: 'خالد العنزي', details: 'إنشاء الخطاب وتصنيفه كـ سري وعاجل' },
      { id: 't4', date: '2026-12-30 08:45', action: 'attachment', user: 'خالد العنزي', details: 'إرفاق كشف المطابقة واستخراج النص عبر OCR' },
      { id: 't5', date: '2026-12-30 09:20', action: 'view', user: 'أحمد المحمد', details: 'تم الاطلاع وبدء تجهيز الرد' },
    ],
  },
  {
    id: 'doc-3',
    referenceNumber: '100-00-00-0204-26-104',
    subject: 'اعتماد خطة التحول الرقمي وأرشفة السجلات التاريخية 2027',
    date: '2026-12-31',
    from: 'مكتب المدير العام',
    to: 'قسم المحفوظات',
    type: 'incoming',
    security: SecurityLevel.IMPORTANT,
    priority: 'urgent',
    status: 'active',
    hasDigitalSignature: true,
    isTracked: true,
    keywords: ['التحول الرقمي', 'أرشفة', 'خطة 2027'],
    recipientsHeader: 'السيد/ رئيس قسم المحفوظات\nالمحترم',
    content: '<p>إشارةً إلى اجتماع لجنة التحول الرقمي رقم (14)، تقرر اعتماد خطة رقمنة الأرشيف التاريخي وتفعيل تطبيق «تراسل» للهواتف الذكية بدءاً من مطلع العام الجديد.</p>',
    ccRecipients: ['لجنة التحول الرقمي'],
    trackingHistory: [
      { id: 't6', date: '2026-12-31 11:00', action: 'status_change', user: 'مكتب المدير العام', details: 'اعتماد القرار وتوجيهه للتنفيذ' },
    ],
  },
  {
    id: 'doc-4',
    referenceNumber: '104-00-00-0150-26-500',
    subject: 'رد على استفسار وزارة المالية بخصوص الميزانية التسييرية',
    date: '2026-12-27',
    from: 'قسم المحفوظات',
    to: 'وزارة المالية',
    type: 'outgoing',
    security: SecurityLevel.IMPORTANT,
    priority: 'normal',
    status: 'active',
    hasDigitalSignature: true,
    isTracked: true,
    attachmentCount: 1,
    attachmentName: 'تقرير_الميزانية.pdf',
    keywords: ['وزارة المالية', 'ميزانية', 'خارجي'],
    recipientsHeader: 'السيد/ مدير إدارة الميزانية بوزارة المالية\nالمحترم',
    content: '<p>بالإشارة إلى كتابكم ذي الرقم الإشاري (500-12-00-0811-26)، نرفق لكم البيان التفصيلي للمصروفات الفعلية ومذكرة الإيضاحات المالية المعتمدة.</p>',
    ccRecipients: ['إدارة الشؤون الإدارية والمالية', 'مكتب المدير العام'],
    trackingHistory: [
      { id: 't7', date: '2026-12-27 11:00', action: 'status_change', user: 'أحمد المحمد', details: 'اعتماد وتصدير الخطاب للجهة الخارجية' },
      { id: 't8', date: '2026-12-28 09:00', action: 'reply', user: 'وزارة المالية', details: 'تأكيد استلام المعاملة وقيدها بالوارد' },
    ],
  },
  {
    id: 'doc-5',
    referenceNumber: '104-00-00-0155-26-201',
    subject: 'تقرير الأداء الشهري لحركة الصادر والوارد والأرشفة',
    date: '2026-12-29',
    from: 'قسم المحفوظات',
    to: 'مكتب المراجعة الداخلية',
    type: 'outgoing',
    security: SecurityLevel.NORMAL,
    priority: 'normal',
    status: 'active',
    hasDigitalSignature: true,
    isTracked: false,
    keywords: ['تقرير شهري', 'أداء', 'إحصائيات'],
    recipientsHeader: 'السيد/ مدير مكتب المراجعة الداخلية\nالمحترم',
    content: '<p>نرفع لكم خلاصة حركة التراسل الإداري للشهر المنصرم، حيث بلغت نسبة إنجاز المعاملات العاجلة 96% ضمن المهلة النظامية.</p>',
    ccRecipients: ['مكتب المدير العام'],
    trackingHistory: [
      { id: 't9', date: '2026-12-29 13:40', action: 'status_change', user: 'أحمد المحمد', details: 'إنشاء الخطاب واعتماده' },
    ],
  },
];

export const DEFAULT_CONFIG: TarasolConfig = {
  verticalCorrespondence: true,
  horizontalCorrespondence: false,
  defaultPrintSettings: {
    showBarcode: true,
    showQRCode: true,
    showStamp: true,
    showSignature: true,
    marginTop: 36,
    marginBottom: 26,
    marginLeft: 18,
    marginRight: 18,
  },
};

export function initTarasolStore(): void {
  if (!localStorage.getItem(KEYS.DOCS)) {
    localStorage.setItem(KEYS.DOCS, JSON.stringify(INITIAL_DOCUMENTS));
  }
  if (!localStorage.getItem(KEYS.UNITS)) {
    localStorage.setItem(KEYS.UNITS, JSON.stringify(INITIAL_UNITS));
  }
  if (!localStorage.getItem(KEYS.EMPLOYEES)) {
    localStorage.setItem(KEYS.EMPLOYEES, JSON.stringify(INITIAL_EMPLOYEES));
  }
  if (!localStorage.getItem(KEYS.RULES)) {
    localStorage.setItem(KEYS.RULES, JSON.stringify(INITIAL_RULES));
  }
  if (!localStorage.getItem(KEYS.CONFIG)) {
    localStorage.setItem(KEYS.CONFIG, JSON.stringify(DEFAULT_CONFIG));
  }
  if (!localStorage.getItem(KEYS.COUNTER)) {
    localStorage.setItem(KEYS.COUNTER, JSON.stringify({ value: 210 }));
  }
}

export function getDocuments(): DocumentData[] {
  initTarasolStore();
  try {
    return JSON.parse(localStorage.getItem(KEYS.DOCS) || '[]');
  } catch {
    return INITIAL_DOCUMENTS;
  }
}

export function saveDocument(doc: DocumentData): void {
  const docs = getDocuments();
  const idx = docs.findIndex((d) => d.id === doc.id);
  if (idx >= 0) {
    docs[idx] = doc;
  } else {
    docs.unshift(doc);
  }
  localStorage.setItem(KEYS.DOCS, JSON.stringify(docs));
  void pushDocumentToHosting(doc);
}

export function getUnits(): AdminUnit[] {
  initTarasolStore();
  return JSON.parse(localStorage.getItem(KEYS.UNITS) || '[]');
}

export function getEmployees(): Employee[] {
  initTarasolStore();
  return JSON.parse(localStorage.getItem(KEYS.EMPLOYEES) || '[]');
}

export function getRules(): CorrespondenceRule[] {
  initTarasolStore();
  return JSON.parse(localStorage.getItem(KEYS.RULES) || '[]');
}

export function saveRule(rule: CorrespondenceRule): void {
  const rules = getRules();
  const idx = rules.findIndex((r) => r.id === rule.id);
  if (idx >= 0) rules[idx] = rule;
  else rules.unshift(rule);
  localStorage.setItem(KEYS.RULES, JSON.stringify(rules));
  void pushRuleToHosting(rule);
}

export function deleteRule(id: string): void {
  const rules = getRules().filter((r) => r.id !== id);
  localStorage.setItem(KEYS.RULES, JSON.stringify(rules));
  void deleteRuleFromHosting(id);
}

export function getConfig(): TarasolConfig {
  initTarasolStore();
  try {
    return JSON.parse(localStorage.getItem(KEYS.CONFIG) || JSON.stringify(DEFAULT_CONFIG));
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(cfg: TarasolConfig): void {
  localStorage.setItem(KEYS.CONFIG, JSON.stringify(cfg));
  void pushSettingsToHosting(cfg);
}

export async function hydrateFromHosting(): Promise<boolean> {
  const remote = await syncBootstrapFromHosting();
  if (!remote) return false;
  if (remote.documents && remote.documents.length > 0) {
    localStorage.setItem(KEYS.DOCS, JSON.stringify(remote.documents));
  }
  if (remote.rules && remote.rules.length > 0) {
    localStorage.setItem(KEYS.RULES, JSON.stringify(remote.rules));
  }
  if (remote.config) {
    localStorage.setItem(KEYS.CONFIG, JSON.stringify(remote.config));
  }
  return true;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function generateReferenceNumber(fromCode = '104', toCode = '000', increment = true): string {
  const raw = localStorage.getItem(KEYS.COUNTER);
  const counter = raw ? JSON.parse(raw) : { value: 210 };
  const nextVal = counter.value + 1;
  if (increment) {
    localStorage.setItem(KEYS.COUNTER, JSON.stringify({ value: nextVal }));
  }
  const yy = new Date().getFullYear().toString().slice(-2);
  return `${fromCode.padStart(3, '0')}-01-00-${nextVal.toString().padStart(4, '0')}-${yy}-${toCode.padStart(3, '0')}`;
}

export function getFormalTitle(unit: AdminUnit): string {
  switch (unit.type) {
    case 'إدارة':
      return `السيد/ مدير ${unit.name}`;
    case 'قسم':
      return `السيد/ رئيس ${unit.name}`;
    case 'مكتب':
      return `السيد/ مدير ${unit.name}`;
    case 'لجنة':
      return `السيد/ رئيس ${unit.name}`;
    case 'ديوان المعهد':
      return `السيد/ ${unit.name}`;
    default:
      return `السيد/ مدير ${unit.name}`;
  }
}

export function getCurrentDateISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function getSavedUser(): Employee | null {
  try {
    const raw = localStorage.getItem(KEYS.SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUserSession(emp: Employee | null): void {
  if (!emp) localStorage.removeItem(KEYS.SESSION);
  else localStorage.setItem(KEYS.SESSION, JSON.stringify(emp));
}

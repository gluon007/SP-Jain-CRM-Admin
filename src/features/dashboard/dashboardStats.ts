import type { ApplicationRecord, IconName, PageId, PaymentRecord } from '../../types/crm';

export interface DashboardStats {
  total: number;
  completed: number;
  incompleted: number;
  drafts: number;
  submitted: number;
  pendingDocs: number;
  supportIndia: number;
  paidCount: number;
  pendingPayments: number;
  totalCollected: number;
  byProgram: Array<[string, number]>;
}

export interface KpiCardItem {
  label: string;
  value: string;
  detail: string;
  icon: IconName;
  toneClass: string;
  onClick: () => void;
}

export interface PipelineStageItem {
  label: string;
  count: number;
  color: string;
  filter: string;
}

export interface AttentionQueueItem {
  title: string;
  subtitle: string;
  count: number;
  icon: IconName;
  tone: string;
  target: PageId;
  filter?: string;
}

/** Derives live admissions KPIs, stage counts, and fee totals from session state. */
export function computeDashboardStats(
  records: ApplicationRecord[],
  payments: PaymentRecord[],
): DashboardStats {
  const total = records.length;
  const completed = records.filter((r) => r.applicationStatus === 'Completed').length;
  const incompleted = total - completed;
  const drafts = records.filter((r) => r.status === 'Draft').length;
  const submitted = records.filter((r) => r.status === 'Submitted').length;
  const pendingDocs = records.filter((r) => r.status === 'Pending Documents').length;
  const supportIndia = records.filter((r) => r.supportReq === 'Yes').length;

  const paidPayments = payments.filter((p) => p.status === 'Y');
  const pendingPayments = payments.filter((p) => p.status !== 'Y').length;
  const totalCollected = paidPayments.reduce(
    (sum, p) => sum + (Number.parseFloat(p.paidAmount || p.amountToPay) || 0),
    0,
  );

  const byProgram = Array.from(
    records.reduce((map, r) => {
      map.set(r.programCode, (map.get(r.programCode) ?? 0) + 1);
      return map;
    }, new Map<string, number>()),
  );

  return {
    total,
    completed,
    incompleted,
    drafts,
    submitted,
    pendingDocs,
    supportIndia,
    paidCount: paidPayments.length,
    pendingPayments,
    totalCollected,
    byProgram,
  };
}

/** Builds the 4 top KPI summary cards with drill-down navigation handlers. */
export function buildKpiCards(
  stats: DashboardStats,
  totalPayments: number,
  onNavigate: (page: PageId, statusFilter?: string) => void,
): KpiCardItem[] {
  return [
    {
      label: 'Total registrations',
      value: String(stats.total),
      detail: `${stats.completed} completed · ${stats.incompleted} in progress`,
      icon: 'users',
      toneClass: 'kpi-blue',
      onClick: () => onNavigate('Registration Details'),
    },
    {
      label: 'Submitted applications',
      value: String(stats.submitted),
      detail: `${stats.drafts} drafts · ${stats.pendingDocs} awaiting docs`,
      icon: 'clock',
      toneClass: 'kpi-amber',
      onClick: () => onNavigate('Registration Details', 'Submitted'),
    },
    {
      label: 'Completed forms',
      value: String(stats.completed),
      detail:
        stats.total > 0
          ? `${Math.round((stats.completed / stats.total) * 100)}% completion rate`
          : 'No registrations yet',
      icon: 'check',
      toneClass: 'kpi-emerald',
      onClick: () => onNavigate('Registration Details', 'Completed'),
    },
    {
      label: 'Fee payments paid',
      value: `USD ${stats.totalCollected.toFixed(0)}`,
      detail: `${stats.paidCount} of ${totalPayments} paid · ${stats.pendingPayments} pending/failed`,
      icon: 'creditCard',
      toneClass: 'kpi-indigo',
      onClick: () => onNavigate('Payments'),
    },
  ];
}

/** Mutually exclusive workflow stages summing to total registrations. */
export function buildPipelineStages(stats: DashboardStats): PipelineStageItem[] {
  return [
    {
      label: 'Drafts',
      count: stats.drafts,
      color: 'var(--stage-draft)',
      filter: 'Draft',
    },
    {
      label: 'Submitted',
      count: stats.submitted,
      color: 'var(--stage-submitted)',
      filter: 'Submitted',
    },
    {
      label: 'Pending Docs',
      count: stats.pendingDocs,
      color: 'var(--stage-pending)',
      filter: 'Pending Documents',
    },
  ];
}

export function buildAttentionQueue(
  stats: DashboardStats,
  pendingDocsCount: number,
  pendingUpdatesCount: number,
): AttentionQueueItem[] {
  return [
    {
      title: 'Submitted applications',
      subtitle: 'View submitted applications and check applicant details',
      count: stats.submitted,
      icon: 'file',
      tone: 'attn-blue',
      target: 'Registration Details',
      filter: 'Submitted',
    },
    {
      title: 'Draft applications',
      subtitle: 'Incomplete registrations saved in draft status',
      count: stats.drafts,
      icon: 'clock',
      tone: 'attn-amber',
      target: 'Registration Details',
      filter: 'Draft',
    },
    {
      title: 'Documents pending verification',
      subtitle: 'Verify uploaded applicant documents',
      count: pendingDocsCount,
      icon: 'folder',
      tone: 'attn-emerald',
      target: 'Documents',
    },
    {
      title: 'Details update requests',
      subtitle: 'Approve or reject applicant profile changes',
      count: pendingUpdatesCount,
      icon: 'edit',
      tone: 'attn-amber',
      target: 'Details Update',
    },
    {
      title: 'Pending or failed payments',
      subtitle: 'Reconcile application fee transactions',
      count: stats.pendingPayments,
      icon: 'creditCard',
      tone: 'attn-indigo',
      target: 'Payments',
    },
  ];
}

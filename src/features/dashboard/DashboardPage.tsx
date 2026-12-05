import { useMemo } from 'react';
import type { ApplicationRecord, IconName, PageId, PaymentRecord } from '../../types/crm';
import { getAvatarTintClass, getInitials } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Icon } from '../../components/ui/Icon';

interface DashboardPageProps {
  records: ApplicationRecord[];
  payments: PaymentRecord[];
  pendingDocsCount: number;
  pendingUpdatesCount: number;
  onOpenApplication: (record: ApplicationRecord) => void;
  onEditApplication: (record: ApplicationRecord) => void;
  onNavigate: (page: PageId, statusFilter?: string, programFilter?: string) => void;
}

export function DashboardPage({
  records,
  payments,
  pendingDocsCount,
  pendingUpdatesCount,
  onOpenApplication,
  onEditApplication,
  onNavigate,
}: DashboardPageProps) {
  const stats = useMemo(() => {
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
  }, [records, payments]);

  const recentRows = records.slice(0, 5);

  const kpiCards: Array<{
    label: string;
    value: string;
    detail: string;
    icon: IconName;
    toneClass: string;
    onClick: () => void;
  }> = [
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
      detail: `${stats.paidCount} of ${payments.length} paid · ${stats.pendingPayments} pending/failed`,
      icon: 'creditCard',
      toneClass: 'kpi-indigo',
      onClick: () => onNavigate('Payments'),
    },
  ];

  // Mutually exclusive stages summing to total registrations
  const pipelineStages = [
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

  const attentionQueue: Array<{
    title: string;
    subtitle: string;
    count: number;
    icon: IconName;
    tone: string;
    target: PageId;
    filter?: string;
  }> = [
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

  return (
    <div className="dash-stack">
      {/* Row 1: 4 Branded KPI Cards */}
      <section className="dash-kpis" aria-label="Key performance indicators">
        {kpiCards.map((kpi) => (
          <button
            type="button"
            className={`dash-kpi-card ${kpi.toneClass}`}
            key={kpi.label}
            onClick={kpi.onClick}
          >
            <div className="metric-top">
              <span>{kpi.label}</span>
              <span className={`metric-icon ${kpi.toneClass}`}>
                <Icon name={kpi.icon} size={15} />
              </span>
            </div>
            <div className="metric-number">{kpi.value}</div>
            <div className="dash-kpi-detail">{kpi.detail}</div>
          </button>
        ))}
      </section>

      {/* Row 2: Pipeline + Needs Attention */}
      <div className="dash-grid">
        <section className="panel dash-card">
          <div className="panel-heading">
            <div className="panel-heading-title">
              <span className="panel-heading-icon blue">
                <Icon name="activity" size={16} />
              </span>
              <h2>Application pipeline</h2>
            </div>
            <span className="intake-pill">2025–26 intake</span>
          </div>

          <div className="dash-card-body">
            <div className="pipeline-summary-row">
              <strong>
                {stats.total} <small>total registrations</small>
              </strong>
              <span className="muted">{stats.supportIndia} India support requests</span>
            </div>

            <div className="dash-pipeline-bar" aria-hidden="true">
              {pipelineStages.map((stage) =>
                stage.count > 0 ? (
                  <span
                    key={stage.label}
                    style={{
                      flex: stage.count,
                      background: stage.color,
                    }}
                  />
                ) : null,
              )}
            </div>

            <div className="pipeline-columns">
              {pipelineStages.map((stage) => {
                const pct = stats.total > 0 ? Math.round((stage.count / stats.total) * 100) : 0;
                return (
                  <button
                    type="button"
                    key={stage.label}
                    className="pipeline-col"
                    onClick={() => onNavigate('Registration Details', stage.filter)}
                  >
                    <span className="dash-stage-label">
                      <i style={{ background: stage.color }} />
                      {stage.label}
                    </span>
                    <div className="pipeline-col-metric">
                      <strong>{stage.count}</strong>
                      <small>{pct}%</small>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pipeline-programs">
              <span className="muted">Programs:</span>
              <div className="pipeline-program-pills">
                {stats.byProgram.map(([code, count]) => (
                  <button
                    type="button"
                    key={code}
                    className="program-pill"
                    onClick={() => onNavigate('Registration Details', 'All', code)}
                  >
                    <strong>{code}</strong>
                    <span>{count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="panel-foot">
            <span>Click any stage or program to filter Registration Details</span>
            <button
              type="button"
              className="text-button"
              onClick={() => onNavigate('Registration Details', 'Submitted')}
            >
              View submitted <Icon name="arrow" />
            </button>
          </div>
        </section>

        <section className="panel dash-card">
          <div className="panel-heading amber-head">
            <div className="panel-heading-title">
              <span className="panel-heading-icon amber">
                <Icon name="alert" size={16} />
              </span>
              <h2>Needs attention</h2>
            </div>
            <span className="attention-total-pill">
              {stats.submitted +
                stats.drafts +
                pendingDocsCount +
                pendingUpdatesCount +
                stats.pendingPayments}{' '}
              open
            </span>
          </div>

          <div className="dash-attention-list">
            {attentionQueue.map((item) => (
              <button
                type="button"
                key={item.title}
                className="dash-attention-item"
                onClick={() => onNavigate(item.target, item.filter)}
              >
                <span className={`quick-icon ${item.tone}`}>
                  <Icon name={item.icon} size={16} />
                </span>
                <span className="dash-attention-text">
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </span>
                <span
                  className={
                    item.count > 0 ? 'dash-count-pill active' : 'dash-count-pill'
                  }
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Row 3: Recent Registrations Summary */}
      <section className="panel">
        <div className="panel-heading">
          <div className="panel-heading-title">
            <span className="panel-heading-icon blue">
              <Icon name="users" size={16} />
            </span>
            <h2>Recent registrations</h2>
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => onNavigate('Registration Details')}
          >
            View all registrations <Icon name="arrow" />
          </button>
        </div>

        <div className="table-wrap">
          <table className="dash-recent-table">
            <thead>
              <tr>
                <th>APPLICANT</th>
                <th>PROGRAM &amp; CYCLE</th>
                <th>PROGRESS</th>
                <th>APPLICATION STATUS</th>
                <th>REVIEW STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {recentRows.map((record, index) => (
                <tr key={record.id} onClick={() => onOpenApplication(record)}>
                  <td>
                    <div className="person">
                      <span className={`avatar ${getAvatarTintClass(index)}`}>
                        {getInitials(record.name)}
                      </span>
                      <div>
                        <strong>{record.name}</strong>
                        <small>{record.userId}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong>{record.programCode}</strong>
                    <small>{record.admissionCycle}</small>
                  </td>
                  <td>
                    <div className="progress-cell">
                      <span className="progress-track" aria-hidden="true">
                        <span
                          className="progress-fill"
                          style={{ width: `${Math.min(100, Math.max(0, record.progress))}%` }}
                        />
                      </span>
                      <span>{record.progress}%</span>
                    </div>
                  </td>
                  <td>
                    <Badge>{record.applicationStatus}</Badge>
                  </td>
                  <td>
                    <Badge>{record.status}</Badge>
                  </td>
                  <td onClick={(event) => event.stopPropagation()}>
                    <div className="dash-row-actions">
                      <button
                        type="button"
                        className="table-link-view"
                        onClick={() => onOpenApplication(record)}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className="table-link-edit"
                        onClick={() => onEditApplication(record)}
                      >
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel-foot">
          <span>
            Showing {recentRows.length} of {records.length} registrations
          </span>
          <span className="muted">Session workspace</span>
        </div>
      </section>
    </div>
  );
}

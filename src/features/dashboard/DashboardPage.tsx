import { useMemo } from 'react';
import type { ApplicationRecord, PageId, PaymentRecord } from '../../types/crm';
import { Icon } from '../../components/ui';
import {
  buildAttentionQueue,
  buildKpiCards,
  buildPipelineStages,
  computeDashboardStats,
} from './dashboardStats';
import { RecentRegistrationsCard } from './RecentRegistrationsCard';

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
  const stats = useMemo(
    () => computeDashboardStats(records, payments),
    [records, payments],
  );

  const recentRows = records.slice(0, 5);
  const kpiCards = buildKpiCards(stats, payments.length, onNavigate);
  const pipelineStages = buildPipelineStages(stats);
  const attentionQueue = buildAttentionQueue(stats, pendingDocsCount, pendingUpdatesCount);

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
                <span className={item.count > 0 ? 'dash-count-pill active' : 'dash-count-pill'}>
                  {item.count}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Row 3: Recent Registrations Summary */}
      <RecentRegistrationsCard
        rows={recentRows}
        totalCount={records.length}
        onOpenApplication={onOpenApplication}
        onEditApplication={onEditApplication}
        onViewAll={() => onNavigate('Registration Details')}
      />
    </div>
  );
}

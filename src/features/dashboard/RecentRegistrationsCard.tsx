import type { ApplicationRecord } from '../../types/crm';
import { getAvatarTintClass, getInitials } from '../../utils/format';
import { Badge, Icon } from '../../components/ui';

interface RecentRegistrationsCardProps {
  rows: ApplicationRecord[];
  totalCount: number;
  onOpenApplication: (record: ApplicationRecord) => void;
  onEditApplication: (record: ApplicationRecord) => void;
  onViewAll: () => void;
}

/** Compact summary table of recent applicant registrations shown on the Dashboard. */
export function RecentRegistrationsCard({
  rows,
  totalCount,
  onOpenApplication,
  onEditApplication,
  onViewAll,
}: RecentRegistrationsCardProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div className="panel-heading-title">
          <span className="panel-heading-icon blue">
            <Icon name="users" size={16} />
          </span>
          <h2>Recent registrations</h2>
        </div>
        <button type="button" className="text-button" onClick={onViewAll}>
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
            {rows.map((record, index) => (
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
          Showing {rows.length} of {totalCount} registrations
        </span>
        <span className="muted">Session workspace</span>
      </div>
    </section>
  );
}

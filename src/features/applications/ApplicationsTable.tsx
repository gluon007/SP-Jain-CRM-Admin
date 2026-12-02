import type { ApplicationRecord } from '../../types/crm';
import { Badge } from '../../components/ui/Badge';

interface ApplicationsTableProps {
  rows: ApplicationRecord[];
  startIndex?: number;
  selectedIds: string[];
  onToggleSelectAll?: (checked: boolean) => void;
  onToggleRow?: (id: string, checked: boolean) => void;
  onToggleSort?: () => void;
  sortAsc?: boolean;
  onSelectRecord: (record: ApplicationRecord) => void;
  onEditRecord?: (record: ApplicationRecord) => void;
  emptyMessage?: string;
}

export function ApplicationsTable({
  rows,
  startIndex = 0,
  selectedIds,
  onToggleSelectAll,
  onToggleRow,
  onToggleSort,
  sortAsc,
  onSelectRecord,
  onEditRecord,
  emptyMessage = 'No applications match your search. Try another name or status.',
}: ApplicationsTableProps) {
  const selectableIds = rows.map((row) => row.id);
  const allSelected =
    selectableIds.length > 0 && selectableIds.every((id) => selectedIds.includes(id));

  return (
    <div className="table-wrap">
      <table className="registration-table">
        <thead>
          <tr>
            <th>
              <input
                aria-label="Select all"
                type="checkbox"
                checked={allSelected}
                disabled={selectableIds.length === 0}
                onChange={(event) => onToggleSelectAll?.(event.target.checked)}
              />
            </th>
            <th>S.No</th>
            <th>View</th>
            <th>Update</th>
            <th>Support Req</th>
            <th>User ID</th>
            <th>Program</th>
            <th>Admission Cycle</th>
            <th
              onClick={onToggleSort}
              className={onToggleSort ? 'click' : undefined}
              aria-sort={onToggleSort ? (sortAsc ? 'ascending' : 'none') : undefined}
            >
              First Name {onToggleSort && <span>↕</span>}
            </th>
            <th>Last Name</th>
            <th>Email</th>
            <th>Contact</th>
            <th>Country</th>
            <th>Nationality</th>
            <th>State</th>
            <th>City</th>
            <th>Postal Code</th>
            <th>Date</th>
            <th>Application Status</th>
            <th>Source</th>
            <th>Progress(in %)</th>
            <th>Application Number</th>
            <th>PS Application Number</th>
            <th>Empl ID</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((record, index) => (
            <tr key={record.id} onClick={() => onSelectRecord(record)}>
              <td onClick={(event) => event.stopPropagation()}>
                <input
                  aria-label={`Select ${record.name}`}
                  type="checkbox"
                  checked={selectedIds.includes(record.id)}
                  onChange={(event) => onToggleRow?.(record.id, event.target.checked)}
                />
              </td>
              <td>{startIndex + index + 1}</td>
              <td onClick={(event) => event.stopPropagation()}>
                <button
                  type="button"
                  className="table-link-view"
                  onClick={() => onSelectRecord(record)}
                >
                  View
                </button>
              </td>
              <td onClick={(event) => event.stopPropagation()}>
                <button
                  type="button"
                  className="table-link-edit"
                  onClick={() => (onEditRecord ?? onSelectRecord)(record)}
                >
                  Edit
                </button>
              </td>
              <td>
                {record.supportReq === 'Yes' ? (
                  <Badge value="Pending">Yes</Badge>
                ) : record.supportReq === '0' ? (
                  '—'
                ) : (
                  record.supportReq
                )}
              </td>
              <td>
                <strong>{record.userId}</strong>
              </td>
              <td>{record.programCode}</td>
              <td>{record.admissionCycle}</td>
              <td>
                <strong>{record.firstName}</strong>
              </td>
              <td>{record.lastName || '—'}</td>
              <td>{record.email}</td>
              <td>{record.contact}</td>
              <td>{record.country}</td>
              <td>{record.nationality || '—'}</td>
              <td>{record.state}</td>
              <td>{record.city}</td>
              <td>{record.postalCode}</td>
              <td>{record.date}</td>
              <td>
                <Badge>{record.applicationStatus}</Badge>
              </td>
              <td>{record.source}</td>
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
              <td>{record.applicationNumber || '—'}</td>
              <td>{record.psApplicationNumber}</td>
              <td>{record.emplId || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <div className="empty">{emptyMessage}</div>}
    </div>
  );
}

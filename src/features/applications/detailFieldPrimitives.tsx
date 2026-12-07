import type { ReactNode } from 'react';
import type { UserDetailsData } from '../../types/crm';

export interface FieldItem {
  label: string;
  value: string;
  wide?: boolean;
  verified?: boolean;
  editControl?: ReactNode;
}

export const YES_NO = ['Yes', 'No'];

export function DetailFieldGrid({
  items,
  columns = 2,
}: {
  items: FieldItem[];
  columns?: 2 | 3;
}) {
  return (
    <div className={columns === 3 ? 'kv-grid kv-grid-3' : 'kv-grid'}>
      {items.map((item) => {
        const isEmpty = !item.value || item.value === '--Please Select--';
        return (
          <div className={item.wide ? 'kv-item kv-item-wide' : 'kv-item'} key={item.label}>
            <span className="kv-label">{item.label}</span>
            {item.editControl ? (
              <div className="kv-control">{item.editControl}</div>
            ) : (
              <div className={isEmpty ? 'kv-readonly-box kv-empty' : 'kv-readonly-box'}>
                <span>{item.value || 'Not provided'}</span>
                {item.verified && !isEmpty && (
                  <span className="kv-check-badge" aria-hidden="true">
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function DetailTable({
  headers,
  rows,
  emptyText = 'No Records Found',
}: {
  headers: string[];
  rows: string[][];
  emptyText?: string;
}) {
  if (rows.length === 0) {
    return <div className="detail-empty">{emptyText}</div>;
  }

  return (
    <div className="detail-subtable-wrap">
      <table className="detail-subtable">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, rowIndex) => (
            <tr key={rowIndex}>
              {cells.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell || '—'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FormCard({
  title,
  tag,
  children,
}: {
  title: string;
  tag?: string;
  children: ReactNode;
}) {
  return (
    <div className="fds-form-card">
      <div className="fds-card-head">
        <h4>{title}</h4>
        {tag && <span className="edu-tag">{tag}</span>}
      </div>
      {children}
    </div>
  );
}

/** Creates reusable input, textarea, select, and detail-patching helpers for section forms. */
export function createFieldHelpers(
  editing: boolean,
  onUpdateDetails: (updater: (prev: UserDetailsData) => UserDetailsData) => void,
) {
  const input = (
    value: string,
    onChange: (next: string) => void,
    ariaLabel: string,
    placeholder?: string,
  ) =>
    editing ? (
      <input
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : undefined;

  const textarea = (
    value: string,
    onChange: (next: string) => void,
    ariaLabel: string,
    placeholder?: string,
  ) =>
    editing ? (
      <textarea
        aria-label={ariaLabel}
        placeholder={placeholder}
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : undefined;

  const select = (
    value: string,
    options: string[],
    onChange: (next: string) => void,
    ariaLabel: string,
  ) =>
    editing ? (
      <select aria-label={ariaLabel} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">--Please Select--</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    ) : undefined;

  const patchDetail =
    <K extends keyof UserDetailsData>(key: K) =>
    (val: UserDetailsData[K]) =>
      onUpdateDetails((prev) => ({ ...prev, [key]: val }));

  const patchGroup =
    <K extends 'visa' | 'other' | 'reference' | 'employment' | 'evaluationTests'>(groupKey: K) =>
    <F extends keyof UserDetailsData[K]>(fieldKey: F) =>
    (val: UserDetailsData[K][F]) =>
      onUpdateDetails((prev) => ({
        ...prev,
        [groupKey]: { ...prev[groupKey], [fieldKey]: val },
      }));

  return { input, textarea, select, patchDetail, patchGroup };
}

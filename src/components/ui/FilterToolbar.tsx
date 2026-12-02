import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface FilterToolbarProps {
  search: string;
  searchPlaceholder: string;
  searchAriaLabel?: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  statusOptions: readonly string[];
  statusAriaLabel?: string;
  onStatusChange: (value: string) => void;
  children?: ReactNode;
}

export function FilterToolbar({
  search,
  searchPlaceholder,
  searchAriaLabel,
  onSearchChange,
  statusFilter,
  statusOptions,
  statusAriaLabel = 'Filter status',
  onStatusChange,
  children,
}: FilterToolbarProps) {
  return (
    <div className="modern-toolbar">
      <div className="search modern-search">
        <Icon name="search" />
        <input
          aria-label={searchAriaLabel ?? searchPlaceholder}
          placeholder={searchPlaceholder}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        {search && (
          <button
            type="button"
            className="search-clear"
            aria-label="Clear search"
            onClick={() => onSearchChange('')}
          >
            ×
          </button>
        )}
      </div>
      <div className="modern-toolbar-controls">
        <select
          aria-label={statusAriaLabel}
          value={statusFilter}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {children}
      </div>
    </div>
  );
}

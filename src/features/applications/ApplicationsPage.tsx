import { useMemo, useState } from 'react';
import { usePagination } from '../../hooks/usePagination';
import type { ApplicationRecord } from '../../types/crm';
import { isDateInRange } from '../../utils/date';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { PaginationFooter } from '../../components/ui/PaginationFooter';
import { ApplicationsTable } from './ApplicationsTable';

const STATUS_OPTIONS = [
  'All',
  'Completed',
  'Incompleted',
  'Under Review',
  'Submitted',
  'Pending Documents',
  'Draft',
] as const;

interface ApplicationsPageProps {
  records: ApplicationRecord[];
  query: string;
  statusFilter: string;
  programFilter: string;
  selectedIds: string[];
  onQueryChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onProgramFilterChange: (value: string) => void;
  onToggleSelectAll: (visibleIds: string[], checked: boolean) => void;
  onToggleRow: (id: string, checked: boolean) => void;
  onOpenApplication: (record: ApplicationRecord) => void;
  onEditApplication?: (record: ApplicationRecord) => void;
  onExportFiltered: (rows: ApplicationRecord[]) => void;
}

export function ApplicationsPage({
  records,
  query,
  statusFilter,
  programFilter,
  selectedIds,
  onQueryChange,
  onStatusFilterChange,
  onProgramFilterChange,
  onToggleSelectAll,
  onToggleRow,
  onOpenApplication,
  onEditApplication,
  onExportFiltered,
}: ApplicationsPageProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [psAppQuery, setPsAppQuery] = useState('');
  const [cycleFilter, setCycleFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortAsc, setSortAsc] = useState(false);

  const programOptions = useMemo(
    () => ['All', ...new Set(records.map((r) => r.programCode))],
    [records],
  );

  const cycleOptions = useMemo(() => {
    const scoped =
      programFilter === 'All'
        ? records
        : records.filter((r) => r.programCode === programFilter);
    return ['All', ...new Set(scoped.map((r) => r.admissionCycle))];
  }, [records, programFilter]);

  const advancedActiveCount = [
    psAppQuery.trim(),
    cycleFilter !== 'All' ? cycleFilter : '',
    startDate.trim(),
    endDate.trim(),
  ].filter(Boolean).length;

  const hasAnyFilter =
    Boolean(query.trim()) ||
    statusFilter !== 'All' ||
    programFilter !== 'All' ||
    advancedActiveCount > 0;

  const handleClearFilters = () => {
    onQueryChange('');
    onStatusFilterChange('All');
    setPsAppQuery('');
    onProgramFilterChange('All');
    setCycleFilter('All');
    setStartDate('');
    setEndDate('');
  };

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const psTerm = psAppQuery.trim().toLowerCase();

    const matches = records.filter((record) => {
      if (term) {
        const searchable = [
          record.name,
          record.email,
          record.userId,
          record.applicationNumber,
          record.psApplicationNumber,
          record.id,
          record.programCode,
          record.city,
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(term)) return false;
      }

      if (psTerm && !record.psApplicationNumber.toLowerCase().includes(psTerm)) {
        return false;
      }

      if (statusFilter !== 'All') {
        const matchesCompletion = record.applicationStatus === statusFilter;
        const matchesWorkflow = record.status === statusFilter;
        if (!matchesCompletion && !matchesWorkflow) return false;
      }

      if (programFilter !== 'All' && record.programCode !== programFilter) {
        return false;
      }

      if (cycleFilter !== 'All' && record.admissionCycle !== cycleFilter) {
        return false;
      }

      if (!isDateInRange(record.date, startDate, endDate)) {
        return false;
      }

      return true;
    });

    if (!sortAsc) return matches;
    return [...matches].sort((a, b) => a.name.localeCompare(b.name));
  }, [
    records,
    query,
    psAppQuery,
    statusFilter,
    programFilter,
    cycleFilter,
    startDate,
    endDate,
    sortAsc,
  ]);

  const filteredIds = useMemo(() => new Set(filtered.map((row) => row.id)), [filtered]);
  const activeSelectedIds = useMemo(
    () => selectedIds.filter((id) => filteredIds.has(id)),
    [selectedIds, filteredIds],
  );

  const filterKey = `${query}|${psAppQuery}|${statusFilter}|${programFilter}|${cycleFilter}|${startDate}|${endDate}|${sortAsc}`;
  const {
    page: safePage,
    pageSize,
    totalPages,
    startIndex,
    pagedItems: pagedRows,
    setPage: setPageNumber,
    changePageSize,
  } = usePagination(filtered, filterKey);
  const visibleIds = pagedRows.map((row) => row.id);

  const activeChips: Array<{ label: string; onClear: () => void }> = [];
  if (query.trim()) {
    activeChips.push({
      label: `Search: "${query.trim()}"`,
      onClear: () => {
        onQueryChange('');
        setPageNumber(1);
      },
    });
  }
  if (statusFilter !== 'All') {
    activeChips.push({
      label: `Status: ${statusFilter}`,
      onClear: () => {
        onStatusFilterChange('All');
        setPageNumber(1);
      },
    });
  }
  if (programFilter !== 'All') {
    activeChips.push({
      label: `Program: ${programFilter}`,
      onClear: () => {
        onProgramFilterChange('All');
        setCycleFilter('All');
        setPageNumber(1);
      },
    });
  }
  if (cycleFilter !== 'All') {
    activeChips.push({
      label: `Cycle: ${cycleFilter}`,
      onClear: () => {
        setCycleFilter('All');
        setPageNumber(1);
      },
    });
  }
  if (psAppQuery.trim()) {
    activeChips.push({
      label: `PS App No: ${psAppQuery.trim()}`,
      onClear: () => {
        setPsAppQuery('');
        setPageNumber(1);
      },
    });
  }
  if (startDate.trim() || endDate.trim()) {
    activeChips.push({
      label: `Date: ${startDate || '…'} – ${endDate || '…'}`,
      onClear: () => {
        setStartDate('');
        setEndDate('');
        setPageNumber(1);
      },
    });
  }

  return (
    <div className="reg-stack">
      <div className="support-notice">
        Support required record validated only for Country India.
      </div>

      <section className="panel">
        {/* Unified Modern Search + Filter Bar */}
        <div className="modern-toolbar">
          <div className="search modern-search">
            <Icon name="search" />
            <input
              aria-label="Search applications"
              placeholder="Search name, email, User ID, PS Appl-No, or Appl-No…"
              value={query}
              onChange={(event) => {
                onQueryChange(event.target.value);
                setPageNumber(1);
              }}
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => {
                  onQueryChange('');
                  setPageNumber(1);
                }}
              >
                ×
              </button>
            )}
          </div>

          <div className="modern-toolbar-controls">
            <select
              aria-label="Filter status"
              value={statusFilter}
              onChange={(event) => {
                onStatusFilterChange(event.target.value);
                setPageNumber(1);
              }}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option === 'All' ? 'All statuses' : option}
                </option>
              ))}
            </select>

            <select
              aria-label="Select Program"
              value={programFilter}
              onChange={(event) => {
                onProgramFilterChange(event.target.value);
                setCycleFilter('All');
                setPageNumber(1);
              }}
            >
              {programOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All programs' : opt}
                </option>
              ))}
            </select>

            <Button
              aria-expanded={showAdvanced}
              onClick={() => setShowAdvanced((prev) => !prev)}
            >
              More filters
              {advancedActiveCount > 0 && (
                <span className="filter-badge">{advancedActiveCount}</span>
              )}
            </Button>

            <Button onClick={() => onExportFiltered(filtered)}>
              <Icon name="export" size={15} /> Export
            </Button>

            {activeSelectedIds.length > 0 && (
              <Button
                primary
                onClick={() =>
                  onExportFiltered(
                    filtered.filter((row) => activeSelectedIds.includes(row.id)),
                  )
                }
              >
                <Icon name="export" size={15} /> Export {activeSelectedIds.length} selected
              </Button>
            )}
          </div>
        </div>

        {/* Collapsible Secondary Filters */}
        {showAdvanced && (
          <div className="advanced-filters">
            <div className="filter-field-group">
              <label htmlFor="filter-cycle">Admission Cycle</label>
              <select
                id="filter-cycle"
                value={cycleFilter}
                onChange={(event) => {
                  setCycleFilter(event.target.value);
                  setPageNumber(1);
                }}
              >
                {cycleOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 'All' ? 'All admission cycles' : opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field-group">
              <label htmlFor="filter-ps-app">PS Appl-No</label>
              <input
                id="filter-ps-app"
                placeholder="Enter PS App No."
                value={psAppQuery}
                onChange={(event) => {
                  setPsAppQuery(event.target.value);
                  setPageNumber(1);
                }}
              />
            </div>

            <div className="filter-field-group">
              <label htmlFor="filter-start-date">Start Date (mm/dd/yyyy)</label>
              <input
                id="filter-start-date"
                placeholder="mm/dd/yyyy"
                value={startDate}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  setPageNumber(1);
                }}
              />
            </div>

            <div className="filter-field-group">
              <label htmlFor="filter-end-date">End Date (mm/dd/yyyy)</label>
              <input
                id="filter-end-date"
                placeholder="mm/dd/yyyy"
                value={endDate}
                onChange={(event) => {
                  setEndDate(event.target.value);
                  setPageNumber(1);
                }}
              />
            </div>
          </div>
        )}

        {/* Active Filter Chips, Result Count & Pagination */}
        <PaginationFooter
          summary={`${filtered.length} applications`}
          page={safePage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={setPageNumber}
          onPageSizeChange={changePageSize}
        >
          {activeChips.map((chip) => (
            <button
              type="button"
              key={chip.label}
              className="filter-chip"
              onClick={chip.onClear}
            >
              <span>{chip.label}</span>
              <span aria-hidden="true">×</span>
            </button>
          ))}
          {hasAnyFilter && (
            <button type="button" className="text-button" onClick={handleClearFilters}>
              Clear all
            </button>
          )}
        </PaginationFooter>

        <ApplicationsTable
          rows={pagedRows}
          startIndex={startIndex}
          selectedIds={activeSelectedIds}
          onToggleSelectAll={(checked) => onToggleSelectAll(visibleIds, checked)}
          onToggleRow={onToggleRow}
          onToggleSort={() => setSortAsc((prev) => !prev)}
          sortAsc={sortAsc}
          onSelectRecord={onOpenApplication}
          onEditRecord={onEditApplication}
        />
      </section>
    </div>
  );
}

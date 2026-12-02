import { useEffect, useMemo, useState } from 'react';
import { usePagination } from '../../hooks/usePagination';
import type {
  ActiveInactiveStatus,
  CampusConfigRow,
  ConfigPageId,
  PlanConfigRow,
  ProgramConfigRow,
  TermConfigRow,
} from '../../types/crm';
import { downloadCsv } from '../../utils/csv';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { PaginationFooter } from '../../components/ui/PaginationFooter';
import { ConfigCreateDrawer } from './ConfigCreateDrawer';
import { ConfigEditModal } from './ConfigEditModal';
import {
  CONFIG_MODULE_SPECS,
  normalizeConfigRows,
  type ConfigDraftInput,
  type EditableConfigRow,
} from './configMetadata';

interface ConfigManagementPageProps {
  page: ConfigPageId;
  programs: ProgramConfigRow[];
  plans: PlanConfigRow[];
  terms: TermConfigRow[];
  campuses: CampusConfigRow[];
  onSaveProgram: (row: ProgramConfigRow) => void;
  onSavePlan: (row: PlanConfigRow) => void;
  onSaveTerm: (row: TermConfigRow) => void;
  onSaveCampus: (row: CampusConfigRow) => void;
  onNotify: (message: string) => void;
}

/** Manages Programs, Plans, Terms, and Campus configurations with search, pagination, and drawers. */
export function ConfigManagementPage({
  page,
  programs,
  plans,
  terms,
  campuses,
  onSaveProgram,
  onSavePlan,
  onSaveTerm,
  onSaveCampus,
  onNotify,
}: ConfigManagementPageProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | ActiveInactiveStatus>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateDrawer, setShowCreateDrawer] = useState(false);
  const [editing, setEditing] = useState<EditableConfigRow>(null);

  useEffect(() => {
    setStatusFilter('All');
    setSearchTerm('');
    setShowCreateDrawer(false);
    setEditing(null);
  }, [page]);

  const spec = CONFIG_MODULE_SPECS[page];
  const programCodes = useMemo(
    () => Array.from(new Set(programs.map((p) => p.programCode))),
    [programs],
  );

  const visibleRows = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return normalizeConfigRows(page, programs, plans, terms, campuses).filter(
      (row) =>
        (statusFilter === 'All' || row.status === statusFilter) &&
        (!query || row.searchBlob.includes(query)),
    );
  }, [page, programs, plans, terms, campuses, statusFilter, searchTerm]);

  const {
    page: safePage,
    pageSize,
    totalPages,
    startIndex,
    pagedItems: pagedRows,
    setPage,
    changePageSize,
  } = usePagination(visibleRows, `${page}|${statusFilter}|${searchTerm}`);

  const handleCreate = (draft: ConfigDraftInput) => {
    const id = `${page.slice(0, 3).toUpperCase()}-${Date.now()}`;
    if (page === 'Programs') {
      onSaveProgram({
        id,
        career: draft.career,
        programCode: draft.code.trim().toUpperCase(),
        description: draft.description.trim(),
        status: draft.status,
      });
    } else if (page === 'Plans') {
      onSavePlan({
        id,
        career: draft.career,
        program: draft.program,
        planCode: draft.code.trim().toUpperCase(),
        description: draft.description.trim(),
        status: draft.status,
      });
    } else if (page === 'Terms') {
      onSaveTerm({
        id,
        career: draft.career,
        program: draft.program,
        termCode: draft.code.trim(),
        termDescription: draft.description.trim(),
        status: draft.status,
      });
    } else {
      onSaveCampus({
        id,
        career: draft.career,
        program: draft.program,
        campus: draft.campus,
        term: draft.code.trim(),
        status: draft.status,
      });
    }

    setShowCreateDrawer(false);
    onNotify(`${page.slice(0, -1)} saved for this session`);
  };

  const handleEditSave = (updated: NonNullable<EditableConfigRow>) => {
    if (updated.kind === 'Programs') onSaveProgram(updated.row);
    if (updated.kind === 'Plans') onSavePlan(updated.row);
    if (updated.kind === 'Terms') onSaveTerm(updated.row);
    if (updated.kind === 'Campuses') onSaveCampus(updated.row);
    setEditing(null);
    onNotify('Configuration record updated');
  };

  const handleExport = () => {
    const csvHeaders = spec.headers.filter((h) => h !== 'Action');
    const csvRows = visibleRows.map((row, index) => [
      index + 1,
      ...(row.primary ? [row.primary, ...row.cells] : row.cells),
      row.status,
    ]);
    downloadCsv(spec.csvFilename, csvHeaders, csvRows);
    onNotify(`${page} exported`);
  };

  return (
    <div className="reg-stack">
      <section className="panel">
        <div className="modern-toolbar">
          <div className="search modern-search">
            <Icon name="search" />
            <input
              aria-label={spec.searchAriaLabel}
              placeholder={spec.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => setSearchTerm('')}
              >
                ×
              </button>
            )}
          </div>
          <div className="modern-toolbar-controls">
            <select
              aria-label="Select Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | ActiveInactiveStatus)}
            >
              <option value="All">Select Status (All)</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <Button onClick={handleExport}>
              <Icon name="export" size={15} /> Export CSV
            </Button>
            <Button
              primary
              aria-expanded={showCreateDrawer}
              onClick={() => setShowCreateDrawer((prev) => !prev)}
            >
              <Icon name="plus" size={15} /> {spec.addButtonLabel}
            </Button>
          </div>
        </div>

        <PaginationFooter
          summary={`${visibleRows.length} ${page.toLowerCase()} · Click Edit on any row to toggle status or update fields`}
          page={safePage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={changePageSize}
        />

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {spec.headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pagedRows.map((row, index) => (
                <tr key={row.id} onClick={() => setEditing(row.editable)}>
                  <td>{startIndex + index + 1}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="table-link-view"
                      onClick={() => setEditing(row.editable)}
                    >
                      Edit
                    </button>
                  </td>
                  {row.primary ? (
                    <>
                      <td>
                        <strong>{row.primary}</strong>
                      </td>
                      {row.cells.map((cell, i) => (
                        <td key={i}>{cell}</td>
                      ))}
                    </>
                  ) : (
                    row.cells.map((cell, i) => (
                      <td key={i}>{i === 1 ? <strong>{cell}</strong> : cell}</td>
                    ))
                  )}
                  <td>
                    <Badge>{row.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleRows.length === 0 && (
            <div className="empty">No configuration records match your filters.</div>
          )}
        </div>
      </section>

      {showCreateDrawer && (
        <ConfigCreateDrawer
          key={page}
          page={page}
          programCodes={programCodes}
          onClose={() => setShowCreateDrawer(false)}
          onCreate={handleCreate}
        />
      )}

      {editing && (
        <ConfigEditModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
}

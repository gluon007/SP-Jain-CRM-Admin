import { useEffect, useMemo, useState } from 'react';
import { usePagination } from '../../hooks/usePagination';
import type { WorkspacePageId, WorkspaceRow } from '../../types/crm';
import { downloadCsv } from '../../utils/csv';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FilterToolbar } from '../../components/ui/FilterToolbar';
import { Modal } from '../../components/ui/Modal';
import { PaginationFooter } from '../../components/ui/PaginationFooter';
import { WorkspaceDetailModal } from './WorkspaceDetailModal';
import { getWorkspacePageSpec } from './workspaceConfig';

interface WorkspaceModulePageProps {
  page: WorkspacePageId;
  rows: WorkspaceRow[];
  onUpsertRow: (page: WorkspacePageId, updated: WorkspaceRow) => void;
  onPrependRow: (page: WorkspacePageId, newRow: WorkspaceRow) => void;
  onNotify: (message: string) => void;
}

export function WorkspaceModulePage({
  page,
  rows,
  onUpsertRow,
  onPrependRow,
  onNotify,
}: WorkspaceModulePageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeRow, setActiveRow] = useState<WorkspaceRow | null>(null);
  const [isNewConfigRecord, setIsNewConfigRecord] = useState(false);
  const [bulkPushOpen, setBulkPushOpen] = useState(false);

  useEffect(() => {
    setSearch('');
    setStatusFilter('All');
    setActiveRow(null);
    setIsNewConfigRecord(false);
    setBulkPushOpen(false);
  }, [page]);

  const spec = useMemo(() => getWorkspacePageSpec(page), [page]);

  const statusOptions = useMemo(
    () => ['All', ...new Set(rows.map((row) => row.status))],
    [rows],
  );

  const visibleRows = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    return rows.filter((row) => {
      const text = Object.values(row).join(' ').toLowerCase();
      const matchesSearch = !normalized || text.includes(normalized);
      const matchesStatus = statusFilter === 'All' || row.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [rows, search, statusFilter]);

  const {
    page: safePage,
    pageSize,
    totalPages,
    pagedItems: pagedRows,
    setPage,
    changePageSize,
  } = usePagination(visibleRows, `${page}|${search}|${statusFilter}`);

  const handleExport = () => {
    downloadCsv(
      `demo-${page.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`,
      spec.headers,
      rows.map((row) => [row.id, row.name, row.detail, row.extra, row.status]),
    );
    onNotify('Demo export downloaded');
  };

  const handleCreateRecord = () => {
    setIsNewConfigRecord(true);
    setActiveRow({
      id: `DEMO-${Date.now()}`,
      name: '',
      detail: '',
      extra: 'New demo record',
      status: 'Active',
      date: 'Today',
    });
  };

  const handleConfirmBulkPush = () => {
    onPrependRow(page, {
      id: `DEMO-${Date.now()}`,
      name: 'Priya Menon',
      detail: 'Simulated Salesforce bulk push',
      extra: '8 fictional records',
      status: 'Info',
      date: new Date().toLocaleString(),
    });
    setBulkPushOpen(false);
    onNotify('Simulation recorded. No data sent externally.');
  };

  return (
    <>
      <section className="panel">
        <FilterToolbar
          search={search}
          searchPlaceholder={`Search ${page.toLowerCase()}…`}
          searchAriaLabel={`Search ${page}`}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          statusOptions={statusOptions}
          onStatusChange={setStatusFilter}
        >
          <Button onClick={handleExport}>Export demo data</Button>
          {spec.isUserConfig && (
            <Button primary onClick={handleCreateRecord}>
              Add record
            </Button>
          )}
          {page === 'Logs & Utilities' && (
            <Button onClick={() => setBulkPushOpen(true)}>Simulate bulk push</Button>
          )}
        </FilterToolbar>

        <PaginationFooter
          summary={`${visibleRows.length} demo records · Click a row for details and actions`}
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
              {pagedRows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => {
                    setIsNewConfigRecord(false);
                    setActiveRow(row);
                  }}
                >
                  <td>
                    <strong>{row.name}</strong>
                    <small>{spec.isUserConfig ? row.id : row.extra}</small>
                  </td>
                  <td>{row.detail}</td>
                  <td>{spec.isUserConfig ? row.id : row.extra}</td>
                  <td>
                    <Badge>{row.status}</Badge>
                  </td>
                  <td>{spec.isUserConfig ? 'View / edit →' : row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleRows.length === 0 && <div className="empty">No records match your filters.</div>}
        </div>
      </section>

      {activeRow && (
        <WorkspaceDetailModal
          key={activeRow.id}
          page={page}
          row={activeRow}
          isNewConfigRecord={isNewConfigRecord}
          isConfig={spec.isUserConfig}
          actions={spec.actions}
          onClose={() => {
            setActiveRow(null);
            setIsNewConfigRecord(false);
          }}
          onSaveConfigRow={(updated) => {
            onUpsertRow(page, updated);
            setActiveRow(null);
            setIsNewConfigRecord(false);
            onNotify('Demo record saved');
          }}
          onApplyStatusAction={(updated) => {
            onUpsertRow(page, updated);
            setActiveRow(updated);
          }}
          onNotify={onNotify}
        />
      )}

      {bulkPushOpen && (
        <Modal ariaLabel="Simulate Salesforce bulk push" onClose={() => setBulkPushOpen(false)}>
          <div className="modal-body">
            <h2>Run a simulated bulk push?</h2>
            <p>
              No Salesforce connection will be used. A fictional event will be added to the demo
              log.
            </p>
          </div>
          <div className="modal-actions">
            <Button onClick={() => setBulkPushOpen(false)}>Cancel</Button>
            <Button primary onClick={handleConfirmBulkPush}>
              Run simulation
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

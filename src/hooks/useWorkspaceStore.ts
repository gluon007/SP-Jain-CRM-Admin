import { useCallback, useState } from 'react';
import { createWorkspaceSeed } from '../data/seedData';
import type { WorkspacePageId, WorkspaceRow } from '../types/crm';

export function useWorkspaceStore() {
  const [tablesByPage, setTablesByPage] = useState<
    Partial<Record<WorkspacePageId, WorkspaceRow[]>>
  >({});

  const getRows = useCallback(
    (page: WorkspacePageId): WorkspaceRow[] =>
      tablesByPage[page] ?? createWorkspaceSeed(page),
    [tablesByPage],
  );

  const upsertRow = useCallback((page: WorkspacePageId, updated: WorkspaceRow) => {
    setTablesByPage((prev) => {
      const current = prev[page] ?? createWorkspaceSeed(page);
      const exists = current.some((row) => row.id === updated.id);
      const nextRows = exists
        ? current.map((row) => (row.id === updated.id ? updated : row))
        : [...current, updated];
      return { ...prev, [page]: nextRows };
    });
  }, []);

  const prependRow = useCallback((page: WorkspacePageId, newRow: WorkspaceRow) => {
    setTablesByPage((prev) => {
      const current = prev[page] ?? createWorkspaceSeed(page);
      return { ...prev, [page]: [newRow, ...current] };
    });
  }, []);

  return { getRows, upsertRow, prependRow };
}

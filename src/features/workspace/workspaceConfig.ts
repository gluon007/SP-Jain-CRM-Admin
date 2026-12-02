import type { WorkspacePageId } from '../../types/crm';

export interface WorkspaceActionSpec {
  label: string;
  nextStatus: string;
  requiresComment: boolean;
}

export interface WorkspacePageSpec {
  headers: [string, string, string, string, string];
  actions: WorkspaceActionSpec[];
  isUserConfig: boolean;
}

const PAGE_HEADERS: Record<WorkspacePageId, [string, string, string, string, string]> = {
  Documents: ['Applicant / Application', 'Document type', 'Reference', 'Status', 'Submitted'],
  'Details Update': ['Applicant / Application', 'Requested field', 'Reference', 'Status', 'Requested'],
  'Users & Access': ['Name', 'Role / access level', 'Identifier', 'Status', 'Action'],
  'Logs & Utilities': ['Actor', 'Event', 'Application', 'Severity', 'Timestamp'],
};

const PAGE_ACTIONS: Partial<Record<WorkspacePageId, WorkspaceActionSpec[]>> = {
  Documents: [
    { label: 'Verify document', nextStatus: 'Verified', requiresComment: false },
    { label: 'Reject document', nextStatus: 'Rejected', requiresComment: true },
    { label: 'Request replacement', nextStatus: 'Replacement requested', requiresComment: true },
  ],
  'Details Update': [
    { label: 'Approve request', nextStatus: 'Approved', requiresComment: false },
    { label: 'Reject request', nextStatus: 'Rejected', requiresComment: true },
  ],
};

export function getWorkspacePageSpec(page: WorkspacePageId): WorkspacePageSpec {
  return {
    headers: PAGE_HEADERS[page],
    actions: PAGE_ACTIONS[page] ?? [],
    isUserConfig: page === 'Users & Access',
  };
}

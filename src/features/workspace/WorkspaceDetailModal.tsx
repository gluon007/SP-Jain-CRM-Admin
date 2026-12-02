import { useState, type FormEvent } from 'react';
import type { WorkspacePageId, WorkspaceRow } from '../../types/crm';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import type { WorkspaceActionSpec } from './workspaceConfig';

interface WorkspaceDetailModalProps {
  page: WorkspacePageId;
  row: WorkspaceRow;
  isNewConfigRecord: boolean;
  isConfig: boolean;
  actions: WorkspaceActionSpec[];
  onClose: () => void;
  onSaveConfigRow: (updated: WorkspaceRow) => void;
  onApplyStatusAction: (updated: WorkspaceRow) => void;
  onNotify: (message: string) => void;
}

export function WorkspaceDetailModal({
  page,
  row,
  isNewConfigRecord,
  isConfig,
  actions,
  onClose,
  onSaveConfigRow,
  onApplyStatusAction,
  onNotify,
}: WorkspaceDetailModalProps) {
  const [draft, setDraft] = useState<WorkspaceRow>(row);
  const [comment, setComment] = useState('');
  const [pendingAction, setPendingAction] = useState<WorkspaceActionSpec | null>(null);

  const modalTitle = isConfig
    ? isNewConfigRecord
      ? 'Add record'
      : 'Edit record'
    : `${page} detail`;

  const handleConfigSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSaveConfigRow({
      ...draft,
      name: draft.name.trim(),
      detail: draft.detail.trim(),
    });
  };

  const handleConfirmAction = () => {
    if (!pendingAction) return;
    const trimmedComment = comment.trim();
    if (pendingAction.requiresComment && !trimmedComment) {
      onNotify('Enter a reason before confirming');
      return;
    }

    onApplyStatusAction({
      ...row,
      status: pendingAction.nextStatus,
      note: trimmedComment || pendingAction.label,
    });
    setComment('');
    setPendingAction(null);
    onNotify('Demo status updated');
  };

  return (
    <Modal
      title={modalTitle}
      ariaLabel={modalTitle}
      headerAction={<Button onClick={onClose}>Close</Button>}
      onClose={onClose}
    >
      <div className="modal-body">
        <div className="notice">
          Fictional demonstration data. Actions affect this browser session only.
        </div>
        <h2>{row.name || 'New record'}</h2>
        <p>
          {row.id} · {row.extra}
        </p>
        <Badge>{row.status}</Badge>

        {isConfig ? (
          <form onSubmit={handleConfigSubmit}>
            <label>
              Display name
              <input
                required
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </label>
            <label>
              Relationship / access description
              <input
                required
                value={draft.detail}
                onChange={(event) => setDraft({ ...draft, detail: event.target.value })}
              />
            </label>
            <label>
              Status
              <select
                value={draft.status}
                onChange={(event) => setDraft({ ...draft, status: event.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
            <Button primary type="submit">
              Save record
            </Button>
          </form>
        ) : (
          <>
            <p>
              {row.detail} · {row.date}
            </p>

            {page === 'Details Update' && (
              <div className="comparison">
                <div>
                  <small>EXISTING EMAIL</small>
                  <p>{row.name.toLowerCase().replace(/\s+/g, '.')}@example.com</p>
                </div>
                <div>
                  <small>REQUESTED EMAIL</small>
                  <p>{row.name.toLowerCase().replace(/\s+/g, '.')}@example.org</p>
                </div>
              </div>
            )}

            {page === 'Documents' && (
              <div className="demo-document">
                <small>FICTIONAL DOCUMENT PREVIEW</small>
                <h2>{row.detail}</h2>
                <p>Applicant: {row.name}</p>
                <p>Demonstration copy. Not a valid identity or academic document.</p>
                <hr />
                <p>Submitted 18 Jun 2025 · Demo admissions intake</p>
              </div>
            )}

            {page === 'Logs & Utilities' && (
              <p>
                Simulated event payload: application={row.extra}; actor={row.name}; event=
                {row.detail}. No external integration was contacted.
              </p>
            )}

            <label>
              Review comment
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Add an explanation for the demo action"
              />
            </label>

            {row.note && <p>Last action: {row.note}</p>}

            {actions.length > 0 && (
              <div className="actions">
                {actions.map((actionSpec) => (
                  <Button
                    key={actionSpec.label}
                    onClick={() => setPendingAction(actionSpec)}
                  >
                    {actionSpec.label}
                  </Button>
                ))}
              </div>
            )}
          </>
        )}

        {pendingAction && (
          <div className="notice">
            <strong>Confirm: {pendingAction.label}?</strong>
            <p>{comment.trim() || 'This will update the fictional record.'}</p>
            <div className="actions">
              <Button onClick={() => setPendingAction(null)}>Cancel</Button>
              <Button primary onClick={handleConfirmAction}>
                Confirm action
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

import { useState, type FormEvent } from 'react';
import { CAREERS } from '../../data/legacyConfigData';
import type { ActiveInactiveStatus, CareerCode } from '../../types/crm';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import type { EditableConfigRow } from './configMetadata';

interface ConfigEditModalProps {
  initial: NonNullable<EditableConfigRow>;
  onClose: () => void;
  onSave: (updated: NonNullable<EditableConfigRow>) => void;
}

/** Modal editor for updating fields or Active/Inactive status of a configuration record. */
export function ConfigEditModal({ initial, onClose, onSave }: ConfigEditModalProps) {
  const [editing, setEditing] = useState<NonNullable<EditableConfigRow>>(initial);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave(editing);
  };

  return (
    <Modal title={`Edit ${editing.kind.slice(0, -1)}`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          <label>
            Career
            <select
              value={editing.row.career}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  row: { ...editing.row, career: e.target.value as CareerCode },
                } as NonNullable<EditableConfigRow>)
              }
            >
              {CAREERS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          {editing.kind === 'Programs' && (
            <>
              <label>
                Program code
                <input
                  required
                  value={editing.row.programCode}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Programs',
                      row: { ...editing.row, programCode: e.target.value.toUpperCase() },
                    })
                  }
                />
              </label>
              <label>
                Program Description
                <input
                  required
                  value={editing.row.description}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Programs',
                      row: { ...editing.row, description: e.target.value },
                    })
                  }
                />
              </label>
            </>
          )}

          {editing.kind === 'Plans' && (
            <>
              <label>
                Plan code
                <input
                  required
                  value={editing.row.planCode}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Plans',
                      row: { ...editing.row, planCode: e.target.value.toUpperCase() },
                    })
                  }
                />
              </label>
              <label>
                Plan Description
                <input
                  required
                  value={editing.row.description}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Plans',
                      row: { ...editing.row, description: e.target.value },
                    })
                  }
                />
              </label>
              <label>
                Program
                <input
                  required
                  value={editing.row.program}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Plans',
                      row: { ...editing.row, program: e.target.value.toUpperCase() },
                    })
                  }
                />
              </label>
            </>
          )}

          {editing.kind === 'Terms' && (
            <>
              <label>
                Term Description
                <input
                  required
                  value={editing.row.termDescription}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Terms',
                      row: { ...editing.row, termDescription: e.target.value },
                    })
                  }
                />
              </label>
              <label>
                Term Code
                <input
                  required
                  value={editing.row.termCode}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Terms',
                      row: { ...editing.row, termCode: e.target.value },
                    })
                  }
                />
              </label>
              <label>
                Program
                <input
                  required
                  value={editing.row.program}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Terms',
                      row: { ...editing.row, program: e.target.value.toUpperCase() },
                    })
                  }
                />
              </label>
            </>
          )}

          {editing.kind === 'Campuses' && (
            <>
              <label>
                Program
                <input
                  required
                  value={editing.row.program}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Campuses',
                      row: { ...editing.row, program: e.target.value.toUpperCase() },
                    })
                  }
                />
              </label>
              <label>
                Campus
                <input
                  required
                  value={editing.row.campus}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Campuses',
                      row: { ...editing.row, campus: e.target.value.toUpperCase() },
                    })
                  }
                />
              </label>
              <label>
                Term
                <input
                  required
                  value={editing.row.term}
                  onChange={(e) =>
                    setEditing({
                      kind: 'Campuses',
                      row: { ...editing.row, term: e.target.value },
                    })
                  }
                />
              </label>
            </>
          )}

          <label>
            Status
            <select
              value={editing.row.status}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  row: { ...editing.row, status: e.target.value as ActiveInactiveStatus },
                } as NonNullable<EditableConfigRow>)
              }
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
        </div>

        <div className="modal-actions">
          <Button onClick={onClose}>Cancel</Button>
          <Button primary type="submit">
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}

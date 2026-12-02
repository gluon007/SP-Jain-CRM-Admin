import { useState, type FormEvent } from 'react';
import type { SystemSettings } from '../../types/crm';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';

interface SystemAdminPageProps {
  settings: SystemSettings;
  onSaveSettings: (next: SystemSettings) => void;
  onNotify: (message: string) => void;
}

export function SystemAdminPage({
  settings,
  onSaveSettings,
  onNotify,
}: SystemAdminPageProps) {
  const [draft, setDraft] = useState<SystemSettings>(settings);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSaveSettings(draft);
    onNotify('Demo preferences saved for this session');
  };

  const handleReset = () => {
    setDraft(settings);
    onNotify('Unsaved changes discarded');
  };

  return (
    <section className="panel">
      <div className="panel-heading">
        <div className="panel-heading-title">
          <span className="panel-heading-icon blue">
            <Icon name="settings" size={16} />
          </span>
          <h2>Workspace preferences</h2>
        </div>
        <Badge>Demo settings</Badge>
      </div>

      <form className="modal-body" onSubmit={handleSubmit}>

        <label>
          Workspace display name
          <input
            required
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          />
        </label>

        <label>
          Notification contact
          <input
            type="email"
            required
            value={draft.email}
            onChange={(event) => setDraft({ ...draft, email: event.target.value })}
          />
        </label>

        <label>
          <input
            type="checkbox"
            checked={draft.notifications}
            onChange={(event) => setDraft({ ...draft, notifications: event.target.checked })}
          />{' '}
          Show demo notification indicators
        </label>

        <div className="actions">
          <Button onClick={handleReset}>Cancel changes</Button>
          <Button primary type="submit">
            Save preferences
          </Button>
        </div>
      </form>
    </section>
  );
}

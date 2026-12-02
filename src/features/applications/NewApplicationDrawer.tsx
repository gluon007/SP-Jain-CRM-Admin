import { useState, type FormEvent } from 'react';
import { CAMPUSES, PROGRAMS } from '../../data/seedData';
import type { NewApplicationDraft } from '../../types/crm';
import { Button } from '../../components/ui/Button';
import { Drawer } from '../../components/ui/Drawer';

interface NewApplicationDrawerProps {
  onClose: () => void;
  onCreateAndFill: (draft: NewApplicationDraft) => void;
}

/** Slide-over form that creates an initial Draft application and redirects to form editing. */
export function NewApplicationDrawer({
  onClose,
  onCreateAndFill,
}: NewApplicationDrawerProps) {
  const [draft, setDraft] = useState<NewApplicationDraft>({
    name: '',
    email: '',
    program: PROGRAMS[0],
    campus: CAMPUSES[0],
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.email.trim()) return;
    onCreateAndFill({
      ...draft,
      name: draft.name.trim(),
      email: draft.email.trim(),
    });
  };

  return (
    <Drawer title="New Application" icon="plus" onClose={onClose}>
      <form className="config-side-form" onSubmit={handleSubmit}>
        <div className="filter-field-group">
          <label htmlFor="new-app-name">Applicant name</label>
          <input
            id="new-app-name"
            required
            type="text"
            placeholder="e.g. Kabir Verma"
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          />
        </div>

        <div className="filter-field-group">
          <label htmlFor="new-app-email">Email address</label>
          <input
            id="new-app-email"
            required
            type="email"
            placeholder="e.g. kabir.verma@example.com"
            value={draft.email}
            onChange={(event) => setDraft({ ...draft, email: event.target.value })}
          />
        </div>

        <div className="filter-field-group">
          <label htmlFor="new-app-program">Program</label>
          <select
            id="new-app-program"
            value={draft.program}
            onChange={(event) => setDraft({ ...draft, program: event.target.value })}
          >
            {PROGRAMS.map((program) => (
              <option key={program} value={program}>
                {program}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field-group">
          <label htmlFor="new-app-campus">Campus</label>
          <select
            id="new-app-campus"
            value={draft.campus}
            onChange={(event) => setDraft({ ...draft, campus: event.target.value })}
          >
            {CAMPUSES.map((campus) => (
              <option key={campus} value={campus}>
                {campus}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-actions-end">
          <Button onClick={onClose}>Cancel</Button>
          <Button primary type="submit">
            Create &amp; Fill Form
          </Button>
        </div>
      </form>
    </Drawer>
  );
}

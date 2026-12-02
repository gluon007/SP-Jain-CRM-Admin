import { useState, type FormEvent } from 'react';
import { CAMPUS_CODES, CAREERS } from '../../data/legacyConfigData';
import { PAGE_ICONS } from '../../data/navigation';
import type { ActiveInactiveStatus, CareerCode, ConfigPageId } from '../../types/crm';
import { Button } from '../../components/ui/Button';
import { Drawer } from '../../components/ui/Drawer';
import { CONFIG_MODULE_SPECS, type ConfigDraftInput } from './configMetadata';

interface ConfigCreateDrawerProps {
  page: ConfigPageId;
  programCodes: string[];
  onClose: () => void;
  onCreate: (draft: ConfigDraftInput) => void;
}

/** Right-side overlay drawer for creating Programs, Plans, Terms, and Campus mappings. */
export function ConfigCreateDrawer({
  page,
  programCodes,
  onClose,
  onCreate,
}: ConfigCreateDrawerProps) {
  const spec = CONFIG_MODULE_SPECS[page];
  const [career, setCareer] = useState<CareerCode>('PG');
  const [program, setProgram] = useState(programCodes[0] ?? 'MGB');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [campus, setCampus] = useState<string>(CAMPUS_CODES[0]);
  const [status, setStatus] = useState<ActiveInactiveStatus>('Active');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onCreate({ career, program, code, description, campus, status });
  };

  return (
    <Drawer
      title={spec.createHeading}
      icon={PAGE_ICONS[page]}
      iconTone="amber"
      badge={spec.hasNewBadge ? 'NEW' : undefined}
      onClose={onClose}
    >
      <form className="config-side-form" onSubmit={handleSubmit}>
        <div className="filter-field-group">
          <label htmlFor="cfg-career">Career</label>
          <select
            id="cfg-career"
            value={career}
            onChange={(e) => setCareer(e.target.value as CareerCode)}
          >
            {CAREERS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {page !== 'Programs' && (
          <div className="filter-field-group">
            <label htmlFor="cfg-program">Program</label>
            <select
              id="cfg-program"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
            >
              {programCodes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        )}

        {page === 'Campuses' && (
          <div className="filter-field-group">
            <label htmlFor="cfg-campus">Campus</label>
            <select
              id="cfg-campus"
              value={campus}
              onChange={(e) => setCampus(e.target.value)}
            >
              {CAMPUS_CODES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="filter-field-group">
          <label htmlFor="cfg-code">{spec.codeLabel}</label>
          <input
            id="cfg-code"
            required
            placeholder={spec.codePlaceholder}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </div>

        {page !== 'Campuses' && (
          <div className="filter-field-group">
            <label htmlFor="cfg-desc">Description</label>
            <input
              id="cfg-desc"
              required
              placeholder="Enter description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        )}

        <div className="filter-field-group">
          <label htmlFor="cfg-status">Status</label>
          <select
            id="cfg-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ActiveInactiveStatus)}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="filter-actions-end">
          <Button onClick={onClose}>Cancel</Button>
          <Button primary type="submit">
            Submit
          </Button>
        </div>
      </form>
    </Drawer>
  );
}

import { useState, type FormEvent } from 'react';
import {
  createUserDetails,
  USER_DETAIL_SECTIONS,
  type UserDetailSectionId,
} from '../../data/applicationDetails';
import type { ApplicationRecord, UserDetailsData } from '../../types/crm';
import { getInitials } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { ApplicationDetailSection } from './ApplicationDetailSection';
import { PrintableApplicationSheet } from './PrintableApplicationSheet';

interface ApplicationDetailsPageProps {
  record: ApplicationRecord;
  initialEditMode?: boolean;
  onBack: () => void;
  onAddNote: (recordId: string, noteText: string) => void;
  onSaveRecord: (
    recordId: string,
    updater: (record: ApplicationRecord) => ApplicationRecord,
  ) => void;
  onNotify: (message: string) => void;
}

type CategoryTab = 'All' | 'Identity & Visa' | 'Academics' | 'Experience & Docs' | 'Other & Refs';

const SECTION_CATEGORIES: Record<Exclude<CategoryTab, 'All'>, UserDetailSectionId[]> = {
  'Identity & Visa': ['Personal Details', 'Visa Details'],
  Academics: ['Educational Details', 'Evaluation Test Details', 'Additional Certificate Details'],
  'Experience & Docs': ['Employment Details', 'Document Details', 'Family Details'],
  'Other & Refs': [
    'Other Details',
    'Language Proficiency Details',
    'Reference Details',
    'Registration & Form Submission Details',
  ],
};

function getSectionMeta(section: UserDetailSectionId, details: UserDetailsData): string | null {
  switch (section) {
    case 'Evaluation Test Details':
      return String(details.evaluationTests.rows.length);
    case 'Additional Certificate Details':
      return String(details.certificates.length);
    case 'Family Details':
      return String(details.family.length);
    case 'Employment Details':
      return String(details.employment.rows.length);
    case 'Document Details':
      return String(details.documents.length);
    case 'Language Proficiency Details':
      return String(details.languages.length);
    default:
      return null;
  }
}

export function ApplicationDetailsPage({
  record,
  initialEditMode = false,
  onBack,
  onAddNote,
  onSaveRecord,
  onNotify,
}: ApplicationDetailsPageProps) {
  const [category, setCategory] = useState<CategoryTab>('All');
  const [activeSection, setActiveSection] = useState<UserDetailSectionId | null>(
    USER_DETAIL_SECTIONS[0],
  );
  const [editing, setEditing] = useState(initialEditMode);
  const [draftRecord, setDraftRecord] = useState<ApplicationRecord>(record);
  const [draftDetails, setDraftDetails] = useState<UserDetailsData>(() =>
    createUserDetails(record),
  );
  const [noteDraft, setNoteDraft] = useState('');

  const displayedRecord = editing ? draftRecord : record;
  const displayedDetails = editing ? draftDetails : createUserDetails(record);

  const visibleSections =
    category === 'All' ? [...USER_DETAIL_SECTIONS] : SECTION_CATEGORIES[category];

  const handleToggleCard = (sectionName: UserDetailSectionId) => {
    setActiveSection((prev) => (prev === sectionName ? null : sectionName));
  };

  const handleSelectNavSection = (sectionName: UserDetailSectionId) => {
    setCategory('All');
    setActiveSection(sectionName);
    const el = document.getElementById(`section-${sectionName}`);
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCategory = (nextCategory: CategoryTab) => {
    setCategory(nextCategory);
    if (nextCategory === 'All') {
      if (!activeSection) {
        setActiveSection(USER_DETAIL_SECTIONS[0]);
      }
      return;
    }
    const groupSections = SECTION_CATEGORIES[nextCategory];
    if (!activeSection || !groupSections.includes(activeSection)) {
      setActiveSection(groupSections[0]);
    }
  };

  const handleStartEdit = () => {
    setDraftRecord(record);
    setDraftDetails(createUserDetails(record));
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftRecord(record);
    setDraftDetails(createUserDetails(record));
    setEditing(false);
  };

  const persistEdits = () => {
    onSaveRecord(record.id, (current) => ({
      ...current,
      email: draftRecord.email,
      contact: draftRecord.contact,
      nationality: draftRecord.nationality,
      city: draftRecord.city,
      postalCode: draftRecord.postalCode,
      psApplicationNumber: draftRecord.psApplicationNumber,
      programCode: draftRecord.programCode,
      status: current.status === 'Draft' ? 'Submitted' : current.status,
      applicationStatus: current.status === 'Draft' ? 'Completed' : current.applicationStatus,
      progress: current.status === 'Draft' ? 100 : current.progress,
      details: draftDetails,
    }));
    setEditing(false);
    onNotify('Application form saved for this session');
  };

  const handleSaveRecord = () => {
    if (!editing) return;
    persistEdits();
  };

  const handlePrintAndSave = () => {
    if (editing) {
      persistEdits();
    } else {
      onNotify('Prepared printable User Details document');
    }

    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      try {
        window.print();
      } catch {
        // Ignore print failures in headless/test environments
      }
    }
  };

  const handleSubmitNote = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    onAddNote(record.id, trimmed);
    setNoteDraft('');
  };

  const notes = record.notes ?? [];

  return (
    <>
      <div className="details-page details-screen-only">
        <div className="details-topbar">
          <Button onClick={onBack}>← Back to applications</Button>
          <div className="actions">
            {editing ? (
              <>
                <Button onClick={handleCancelEdit}>Cancel edit</Button>
                <Button primary onClick={handleSaveRecord}>
                  Save Record
                </Button>
                <Button onClick={handlePrintAndSave}>Print &amp; Save Record</Button>
              </>
            ) : (
              <>
                <Button onClick={handleStartEdit}>Edit record</Button>
                <Button primary onClick={handlePrintAndSave}>
                  Print &amp; Save Record
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Hero Applicant Summary Banner */}
        <section className="panel applicant-hero">
          <div className="applicant-hero-main">
            <span className="avatar hero-avatar">{getInitials(displayedRecord.name)}</span>
            <div className="applicant-hero-info">
              <div className="applicant-hero-title">
                <h2>{displayedRecord.name}</h2>
                <span className="user-id-chip">{displayedRecord.userId}</span>
                <Badge>{displayedRecord.status}</Badge>
                <Badge>{displayedRecord.applicationStatus}</Badge>
              </div>
              <div className="applicant-hero-meta">
                <span>
                  <strong>{displayedRecord.programCode}</strong> · {displayedRecord.admissionCycle}
                </span>
                <span>Campus: {displayedRecord.campus}</span>
                <span>{displayedRecord.email}</span>
                <span>PS App No: {displayedRecord.psApplicationNumber}</span>
              </div>
              <div className="applicant-hero-progress">
                <span className="muted">Application progress</span>
                <span className="progress-track" aria-hidden="true">
                  <span
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, Math.max(0, displayedRecord.progress))}%`,
                    }}
                  />
                </span>
                <strong>{displayedRecord.progress}%</strong>
              </div>
            </div>
          </div>

          <div className="applicant-hero-actions">
            <div className="hero-reviewer">
              <small>Submitted</small>
              <div className="hero-reviewer-row">
                <strong>
                  {displayedRecord.date} · {displayedRecord.source}
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* Spacious 2-column Review Workspace (Single Active Section) */}
        <div className="details-workspace">
          <aside className="details-rail">
            <section className="panel section-nav-panel">
              <div className="panel-heading">
                <div className="panel-heading-title">
                  <span className="panel-heading-icon blue">
                    <Icon name="layers" size={15} />
                  </span>
                  <h2>Sections</h2>
                </div>
                <span className="muted">{USER_DETAIL_SECTIONS.length}</span>
              </div>
              <div className="section-nav-list">
                {USER_DETAIL_SECTIONS.map((sectionName) => {
                  const count = getSectionMeta(sectionName, displayedDetails);
                  const isActive = activeSection === sectionName;
                  return (
                    <button
                      type="button"
                      key={sectionName}
                      aria-current={isActive ? 'true' : undefined}
                      className={isActive ? 'section-nav-item active' : 'section-nav-item'}
                      onClick={() => handleSelectNavSection(sectionName)}
                    >
                      <span>{sectionName}</span>
                      {count !== null && <span className="section-count">{count}</span>}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div className="panel-heading-title">
                  <span className="panel-heading-icon amber">
                    <Icon name="edit" size={15} />
                  </span>
                  <h2>Review notes</h2>
                </div>
                <span className="muted">{notes.length}</span>
              </div>
              <form className="panel-body notes-panel-body" onSubmit={handleSubmitNote}>
                {notes.length > 0 && (
                  <div className="notes-list">
                    {notes.map((note) => (
                      <div className="label-value" key={note.id}>
                        <small>
                          {note.author} · {note.createdAt}
                        </small>
                        <strong>{note.text}</strong>
                      </div>
                    ))}
                  </div>
                )}
                <textarea
                  aria-label="Review notes"
                  placeholder="Add an internal demo note…"
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value)}
                />
                <Button type="submit" disabled={!noteDraft.trim()}>
                  Add note
                </Button>
              </form>
            </section>
          </aside>

          <section className="panel user-details-sheet">
            <div className="panel-heading user-details-header">
              <div className="details-sheet-title">
                <div
                  className="institution-logo institution-logo-sm"
                  role="img"
                  aria-label="SP Jain School of Global Management"
                >
                  <div className="institution-logo-symbol">
                    <img src="/assets/2ad8e.png" alt="" />
                  </div>
                  <div className="institution-logo-wordmark">
                    <img src="/assets/2e4fc.svg" alt="" width="121" height="61" />
                  </div>
                </div>
                <div className="panel-heading-title">
                  <span className="panel-heading-icon blue">
                    <Icon name="file" size={15} />
                  </span>
                  <h2>User Details</h2>
                </div>
              </div>
              <Badge>{editing ? 'Editing' : 'Read-only'}</Badge>
            </div>

            <div className="details-tabs" role="tablist" aria-label="Detail section groups">
              {(
                ['All', 'Identity & Visa', 'Academics', 'Experience & Docs', 'Other & Refs'] as const
              ).map((tab) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === tab}
                  key={tab}
                  className={category === tab ? 'details-tab active' : 'details-tab'}
                  onClick={() => handleSelectCategory(tab)}
                >
                  {tab === 'All' ? 'All Sections' : tab}
                </button>
              ))}
            </div>

            <div className="details-sections-list">
              {visibleSections.map((sectionName) => {
                const isOpen = activeSection === sectionName;
                const count = getSectionMeta(sectionName, displayedDetails);

                return (
                  <div
                    key={sectionName}
                    id={`section-${sectionName}`}
                    className={isOpen ? 'detail-card open' : 'detail-card'}
                  >
                    <button
                      type="button"
                      className="detail-card-header"
                      aria-expanded={isOpen}
                      onClick={() => handleToggleCard(sectionName)}
                    >
                      <span className="detail-card-title">
                        {sectionName}
                        {count !== null && (
                          <span className="section-count">
                            {count} {count === '1' ? 'record' : 'records'}
                          </span>
                        )}
                      </span>
                      <span className="detail-card-chevron">
                        <Icon name="down" size={16} />
                      </span>
                    </button>

                    {isOpen && (
                      <ApplicationDetailSection
                        section={sectionName}
                        record={displayedRecord}
                        details={displayedDetails}
                        editing={editing}
                        onUpdateRecordField={(patch) =>
                          setDraftRecord((prev) => ({ ...prev, ...patch }))
                        }
                        onUpdateDetails={(updater) => setDraftDetails(updater)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Dedicated Formal Print-Only Document (All 12 Sections + Headings, No UI Chrome) */}
      <PrintableApplicationSheet record={displayedRecord} details={displayedDetails} />
    </>
  );
}

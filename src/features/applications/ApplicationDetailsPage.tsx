import { useEffect, useState, type FormEvent } from 'react';
import { createUserDetails, type UserDetailSectionId } from '../../data/applicationDetails';
import type { ApplicationRecord, UserDetailsData } from '../../types/crm';
import { getInitials } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { InstitutionLogo } from '../../components/ui/InstitutionLogo';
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

type FdsTabId =
  | 'Personal'
  | 'Academic'
  | 'Experience'
  | 'Family'
  | 'Other Details'
  | 'References';

interface FdsTabDefinition {
  id: FdsTabId;
  step: number;
  stepTitle: string;
  sections: UserDetailSectionId[];
}

const FDS_TABS: FdsTabDefinition[] = [
  {
    id: 'Personal',
    step: 1,
    stepTitle: 'Step 1: Personal Details',
    sections: ['Personal Details', 'Visa Details'],
  },
  {
    id: 'Academic',
    step: 2,
    stepTitle: 'Step 2: Educational Details',
    sections: [
      'Educational Details',
      'Additional Certificate Details',
      'Evaluation Test Details',
    ],
  },
  {
    id: 'Experience',
    step: 3,
    stepTitle: 'Step 3: Employment Details',
    sections: ['Employment Details'],
  },
  {
    id: 'Family',
    step: 4,
    stepTitle: 'Step 4: Family Details',
    sections: ['Family Details'],
  },
  {
    id: 'Other Details',
    step: 5,
    stepTitle: 'Step 5: Other Details',
    sections: ['Other Details', 'Language Proficiency Details', 'Document Details'],
  },
  {
    id: 'References',
    step: 6,
    stepTitle: 'Step 6: References',
    sections: ['Reference Details', 'Registration & Form Submission Details'],
  },
];

function pctFilled(values: Array<string | undefined>): number {
  if (values.length === 0) return 0;
  const filled = values.filter(
    (v) => Boolean(v && v.trim() && v.trim() !== '--Please Select--'),
  ).length;
  return Math.round((filled / values.length) * 100);
}

function computeTabProgress(
  record: ApplicationRecord,
  details: UserDetailsData,
): Record<FdsTabId, number> {
  const { education, employment, family, other, reference, submission } = details;
  return {
    Personal: pctFilled([
      record.userId,
      record.programCode,
      details.plan,
      details.campusCode,
      record.name,
      details.dateOfBirth,
      record.email,
      record.contact,
      details.passportNumber,
      details.passportExpiry,
      record.nationality,
      record.country,
      record.city,
      record.postalCode,
      details.currentAddress,
      details.permanentAddress,
      details.gender,
      details.maritalStatus,
    ]),
    Academic: pctFilled([
      education.graduation.completionYear,
      education.graduation.educationType,
      education.graduation.degree,
      education.graduation.marksOrGrade,
      education.graduation.universityOrBoard,
      education.graduation.instituteOrSchool,
      education.grade12.instituteOrSchool,
      education.grade12.marksOrGrade,
      education.grade10.instituteOrSchool,
      education.grade10.marksOrGrade,
      details.evaluationTests.hasEvaluationTest,
    ]),
    Experience:
      employment.rows.length > 0 || employment.hasWorkExperience === 'No'
        ? 100
        : employment.hasWorkExperience
          ? 25
          : 0,
    Family: family.length > 0 ? 100 : 0,
    'Other Details': pctFilled([
      other.fundingPlan,
      other.campusAccommodation,
      other.companySponsored,
      other.physicalDisability,
      other.postDegreePlan,
      other.languageSpoken,
      details.documents.length > 0 ? 'docs' : '',
      details.languages.length > 0 ? 'langs' : '',
    ]),
    References: pctFilled([
      reference.heardAboutUs,
      reference.appliedInPast,
      reference.referredByAlumni,
      reference.referredByConsultant,
      reference.preparingOtherExam,
      submission.submissionDate,
    ]),
  };
}

export function ApplicationDetailsPage({
  record,
  initialEditMode = false,
  onBack,
  onAddNote,
  onSaveRecord,
  onNotify,
}: ApplicationDetailsPageProps) {
  const [activeTab, setActiveTab] = useState<FdsTabId>('Personal');
  const [editing, setEditing] = useState(initialEditMode);
  const [draftRecord, setDraftRecord] = useState<ApplicationRecord>(record);
  const [draftDetails, setDraftDetails] = useState<UserDetailsData>(() =>
    createUserDetails(record),
  );
  const [noteDraft, setNoteDraft] = useState('');
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);

  useEffect(() => {
    if (!pdfPreviewOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPdfPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pdfPreviewOpen]);

  const displayedRecord = editing ? draftRecord : record;
  const displayedDetails = editing ? draftDetails : createUserDetails(record);
  const tabProgress = computeTabProgress(displayedRecord, displayedDetails);

  const currentTabIndex = FDS_TABS.findIndex((tab) => tab.id === activeTab);
  const currentTab = FDS_TABS[currentTabIndex] ?? FDS_TABS[0];
  const prevTab = currentTabIndex > 0 ? FDS_TABS[currentTabIndex - 1] : null;
  const nextTab = currentTabIndex < FDS_TABS.length - 1 ? FDS_TABS[currentTabIndex + 1] : null;

  const resetDraft = () => {
    setDraftRecord(record);
    setDraftDetails(createUserDetails(record));
  };

  const persistEdits = () => {
    onSaveRecord(record.id, (current) => ({
      ...current,
      email: draftRecord.email,
      contact: draftRecord.contact,
      nationality: draftRecord.nationality,
      country: draftRecord.country,
      state: draftRecord.state,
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
  const clampedProgress = Math.min(100, Math.max(0, displayedRecord.progress));

  return (
    <>
      <div className="details-page details-screen-only">
        <div className="details-topbar">
          <Button onClick={onBack}>← Back to applications</Button>
          <div className="actions">
            {editing ? (
              <>
                <Button
                  onClick={() => {
                    resetDraft();
                    setEditing(false);
                  }}
                >
                  Cancel edit
                </Button>
                <Button onClick={() => setPdfPreviewOpen(true)}>
                  <Icon name="eye" size={14} /> Preview PDF
                </Button>
                <Button primary onClick={persistEdits}>
                  Save Record
                </Button>
                <Button onClick={handlePrintAndSave}>
                  <Icon name="printer" size={14} /> Download / Print PDF
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => {
                    resetDraft();
                    setEditing(true);
                  }}
                >
                  Edit record
                </Button>
                <Button onClick={() => setPdfPreviewOpen(true)}>
                  <Icon name="eye" size={14} /> Preview PDF
                </Button>
                <Button primary onClick={handlePrintAndSave}>
                  <Icon name="printer" size={14} /> Download / Print PDF
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Hierarchical Applicant Summary Card */}
        <section className="panel applicant-hero" aria-label="Applicant summary">
          <div className="applicant-hero-top">
            <div className="applicant-hero-identity">
              <span className="avatar hero-avatar">{getInitials(displayedRecord.name)}</span>
              <div className="applicant-hero-heading">
                <div className="applicant-hero-title">
                  <h2>{displayedRecord.name}</h2>
                  <span className="user-id-chip">{displayedRecord.userId}</span>
                </div>
                <div className="applicant-hero-statuses">
                  <Badge>{displayedRecord.status}</Badge>
                  <Badge>{displayedRecord.applicationStatus}</Badge>
                </div>
              </div>
            </div>

            <div className="applicant-hero-submission">
              <span className="hero-fact-label">Submitted</span>
              <strong className="hero-submission-value">
                {displayedRecord.date} · {displayedRecord.source}
              </strong>
            </div>
          </div>

          <div className="applicant-hero-facts">
            <div className="hero-fact">
              <span className="hero-fact-label">Program &amp; Cycle</span>
              <strong className="hero-fact-value">
                {displayedRecord.programCode} · {displayedRecord.admissionCycle}
              </strong>
            </div>
            <div className="hero-fact">
              <span className="hero-fact-label">Campus</span>
              <strong className="hero-fact-value">{displayedRecord.campus}</strong>
            </div>
            <div className="hero-fact hero-fact-email">
              <span className="hero-fact-label">Email</span>
              <strong className="hero-fact-value">{displayedRecord.email}</strong>
            </div>
            <div className="hero-fact">
              <span className="hero-fact-label">PS App No</span>
              <strong className="hero-fact-value">{displayedRecord.psApplicationNumber}</strong>
            </div>
            <div className="hero-fact hero-fact-progress">
              <span className="hero-fact-label">Application Progress</span>
              <div className="applicant-hero-progress">
                <span className="progress-track" aria-hidden="true">
                  <span className="progress-fill" style={{ width: `${clampedProgress}%` }} />
                </span>
                <strong>{clampedProgress}%</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width 6-Tab Registration View */}
        <div className="details-workspace">
          <section className="panel user-details-sheet">
            <div className="panel-heading user-details-header">
              <div className="details-sheet-title">
                <InstitutionLogo variant="compact" />
                <div className="panel-heading-title">
                  <span className="panel-heading-icon blue">
                    <Icon name="file" size={15} />
                  </span>
                  <h2>User Details</h2>
                </div>
              </div>
              <Badge>{editing ? 'Editing' : 'Read-only'}</Badge>
            </div>

            <div className="details-tabs fds-tabs" role="tablist" aria-label="Application form tabs">
              {FDS_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    key={tab.id}
                    className={isActive ? 'details-tab active' : 'details-tab'}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <span>{tab.id}</span>
                    <span className="fds-tab-pct">{tabProgress[tab.id]}%</span>
                  </button>
                );
              })}
            </div>

            <div className="fds-workspace" role="tabpanel" aria-label={currentTab.stepTitle}>
              <h3 className="fds-step-heading">{currentTab.stepTitle}</h3>
              <div className="fds-sections-stack">
                {currentTab.sections.map((sectionName) => (
                  <ApplicationDetailSection
                    key={sectionName}
                    section={sectionName}
                    record={displayedRecord}
                    details={displayedDetails}
                    editing={editing}
                    onUpdateRecordField={(patch) =>
                      setDraftRecord((prev) => ({ ...prev, ...patch }))
                    }
                    onUpdateDetails={(updater) => setDraftDetails(updater)}
                  />
                ))}
              </div>
            </div>

            <div className="fds-tab-footer">
              <Button
                disabled={!prevTab}
                onClick={() => {
                  if (prevTab) setActiveTab(prevTab.id);
                }}
              >
                ← {prevTab ? prevTab.id : 'Previous'}
              </Button>
              <span className="fds-step-indicator">
                Step {currentTab.step} of {FDS_TABS.length} · {currentTab.id}
              </span>
              <Button
                primary={Boolean(nextTab)}
                disabled={!nextTab}
                onClick={() => {
                  if (nextTab) setActiveTab(nextTab.id);
                }}
              >
                {nextTab ? `${nextTab.id} →` : 'End of Form'}
              </Button>
            </div>
          </section>

          <section className="panel notes-panel-full">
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
                <div className="notes-list notes-list-grid">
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
              <div className="notes-composer">
                <textarea
                  aria-label="Review notes"
                  placeholder="Add an internal demo note…"
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value)}
                />
                <Button type="submit" disabled={!noteDraft.trim()}>
                  Add note
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>

      {/* Dedicated Formal Print Dossier */}
      {pdfPreviewOpen ? (
        <div className="overlay pdf-preview-overlay" onClick={() => setPdfPreviewOpen(false)}>
          <section
            className="modal pdf-preview-modal"
            role="dialog"
            aria-modal="true"
            aria-label="SP Jain PDF Export Preview"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="pdf-preview-toolbar">
              <div className="pdf-preview-title">
                <h2>SP Jain PDF Export Preview</h2>
                <p>
                  {displayedRecord.name} · {displayedRecord.programCode} ({displayedRecord.userId})
                </p>
              </div>
              <div className="pdf-preview-actions">
                <Button onClick={() => setPdfPreviewOpen(false)}>Close</Button>
                <Button primary onClick={handlePrintAndSave}>
                  <Icon name="printer" size={14} /> Download / Print PDF
                </Button>
              </div>
            </div>
            <div className="pdf-preview-stage">
              <PrintableApplicationSheet record={displayedRecord} details={displayedDetails} />
            </div>
          </section>
        </div>
      ) : (
        <PrintableApplicationSheet record={displayedRecord} details={displayedDetails} />
      )}
    </>
  );
}

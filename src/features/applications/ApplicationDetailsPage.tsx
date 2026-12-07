import { useState, type FormEvent } from 'react';
import { createUserDetails } from '../../data/applicationDetails';
import type { ApplicationRecord, UserDetailsData } from '../../types/crm';
import { Badge, Button, Icon, InstitutionLogo } from '../../components/ui';
import { PdfPreviewModal, triggerPdfPrint } from '../pdf';
import { ApplicantHeroCard } from './ApplicantHeroCard';
import { ApplicationDetailSection } from './ApplicationDetailSection';
import { computeTabProgress, FDS_TABS, type FdsTabId } from './applicationProgress';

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

    triggerPdfPrint();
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
        <ApplicantHeroCard record={displayedRecord} />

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

      {/* Dedicated Formal Print Dossier & Preview Modal */}
      <PdfPreviewModal
        open={pdfPreviewOpen}
        record={displayedRecord}
        details={displayedDetails}
        onClose={() => setPdfPreviewOpen(false)}
        onPrint={handlePrintAndSave}
      />
    </>
  );
}

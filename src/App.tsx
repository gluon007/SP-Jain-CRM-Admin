import { useEffect, useState } from 'react';
import { CONFIG_PAGES, WORKSPACE_PAGES } from './data/navigation';
import { DEFAULT_SYSTEM_SETTINGS } from './data/seedData';
import { useApplicationsStore } from './hooks/useApplicationsStore';
import { useConfigStore } from './hooks/useConfigStore';
import { usePaymentsStore } from './hooks/usePaymentsStore';
import { useToast } from './hooks/useToast';
import { useWorkspaceStore } from './hooks/useWorkspaceStore';
import type {
  ApplicationRecord,
  AppModalState,
  ConfigPageId,
  NavLayout,
  NewApplicationDraft,
  PageId,
  SystemSettings,
  UiVersion,
  WorkspacePageId,
} from './types/crm';
import { downloadCsv } from './utils/csv';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { MobileNavDrawer } from './components/layout/MobileNavDrawer';
import { Navbar } from './components/layout/Navbar';
import { PageHeader } from './components/layout/PageHeader';
import { SidebarNav } from './components/layout/SidebarNav';
import { AppModals } from './components/modals/AppModals';
import { Toast } from './components/ui/Toast';
import { SystemAdminPage } from './features/admin/SystemAdminPage';
import { ApplicationDetailsPage } from './features/applications/ApplicationDetailsPage';
import { ApplicationsPage } from './features/applications/ApplicationsPage';
import { NewApplicationDrawer } from './features/applications/NewApplicationDrawer';
import { ConfigManagementPage } from './features/config/ConfigManagementPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { PaymentsPage } from './features/payments/PaymentsPage';
import { WorkspaceModulePage } from './features/workspace/WorkspaceModulePage';

export default function App() {
  const [page, setPage] = useState<PageId>('Dashboard');
  const [navLayout, setNavLayout] = useState<NavLayout>('top');
  const [uiVersion, setUiVersion] = useState<UiVersion>('new');
  const [detailsEditMode, setDetailsEditMode] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.uiVersion = uiVersion;
  }, [uiVersion]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [programFilter, setProgramFilter] = useState('All');
  const [modal, setModal] = useState<AppModalState>(null);
  const [newAppDrawerOpen, setNewAppDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SYSTEM_SETTINGS);

  const { toast, notify, dismiss } = useToast();
  const {
    records,
    selectedIds,
    activeRecord,
    setActiveRecordId,
    toggleSelectAll,
    toggleRow,
    clearSelection,
    createApplication,
    addNote,
    updateRecord,
  } = useApplicationsStore();
  const { getRows, upsertRow, prependRow } = useWorkspaceStore();
  const {
    programs,
    plans,
    terms,
    campuses,
    upsertProgram,
    upsertPlan,
    upsertTerm,
    upsertCampus,
  } = useConfigStore();
  const { payments, updatePayment } = usePaymentsStore();

  const navigate = (
    nextPage: PageId,
    nextStatusFilter = 'All',
    nextProgramFilter = 'All',
  ) => {
    setPage(nextPage);
    setQuery('');
    setStatusFilter(nextStatusFilter);
    setProgramFilter(nextProgramFilter);
    clearSelection();
  };

  const handleOpenApplication = (record: ApplicationRecord, editMode = false) => {
    setActiveRecordId(record.id);
    setDetailsEditMode(editMode);
    navigate('Application Details');
  };

  const handleExportApplications = (rowsToExport: ApplicationRecord[] = records) => {
    downloadCsv(
      'registration-details.csv',
      [
        'S.No',
        'Support Req',
        'User ID',
        'Program',
        'Admission Cycle',
        'First Name',
        'Last Name',
        'Email',
        'Contact',
        'Country',
        'Nationality',
        'State',
        'City',
        'Postal Code',
        'Date',
        'Application Status',
        'Source',
        'Progress(in %)',
        'Application Number',
        'PS Application Number',
        'Empl ID',
      ],
      rowsToExport.map((record, index) => [
        index + 1,
        record.supportReq,
        record.userId,
        record.programCode,
        record.admissionCycle,
        record.firstName,
        record.lastName,
        record.email,
        record.contact,
        record.country,
        record.nationality,
        record.state,
        record.city,
        record.postalCode,
        record.date,
        record.applicationStatus,
        record.source,
        `${record.progress}%`,
        record.applicationNumber,
        record.psApplicationNumber,
        record.emplId,
      ]),
    );
    notify('Registration records exported');
  };

  const handleCreateApplication = (draft: NewApplicationDraft) => {
    const created = createApplication(draft, 'Draft');
    setNewAppDrawerOpen(false);
    notify('Application draft created — fill out the User Details form');
    handleOpenApplication(created, true);
  };

  const handleAddNote = (recordId: string, noteText: string) => {
    addNote(recordId, noteText);
    notify('Demo review note recorded for this session');
  };

  const pendingDocsCount = getRows('Documents').filter((r) => r.status === 'Pending').length;
  const pendingUpdatesCount = getRows('Details Update').filter(
    (r) => r.status === 'Pending',
  ).length;

  const mainContent = (
    <main className={navLayout === 'side' ? 'main-side-nav' : 'main-top-nav'}>
      <PageHeader
        page={page}
        activeRecord={activeRecord}
        onExportApplications={() => handleExportApplications(records)}
        onNewApplication={() => setNewAppDrawerOpen(true)}
      />

      {page === 'Dashboard' && (
        <DashboardPage
          records={records}
          payments={payments}
          pendingDocsCount={pendingDocsCount}
          pendingUpdatesCount={pendingUpdatesCount}
          onOpenApplication={(record) => handleOpenApplication(record, false)}
          onEditApplication={(record) => handleOpenApplication(record, true)}
          onNavigate={navigate}
        />
      )}

      {page === 'Registration Details' && (
        <ApplicationsPage
          records={records}
          query={query}
          statusFilter={statusFilter}
          programFilter={programFilter}
          selectedIds={selectedIds}
          onQueryChange={setQuery}
          onStatusFilterChange={setStatusFilter}
          onProgramFilterChange={setProgramFilter}
          onToggleSelectAll={toggleSelectAll}
          onToggleRow={toggleRow}
          onOpenApplication={(record) => handleOpenApplication(record, false)}
          onEditApplication={(record) => handleOpenApplication(record, true)}
          onExportFiltered={handleExportApplications}
        />
      )}

      {page === 'Application Details' && (
        <ApplicationDetailsPage
          key={`${activeRecord.id}-${detailsEditMode ? 'edit' : 'view'}`}
          record={activeRecord}
          initialEditMode={detailsEditMode}
          onBack={() => navigate('Registration Details')}
          onAddNote={handleAddNote}
          onSaveRecord={updateRecord}
          onNotify={notify}
        />
      )}

      {page === 'Payments' && (
        <PaymentsPage
          payments={payments}
          onUpdatePayment={updatePayment}
          onNotify={notify}
        />
      )}

      {CONFIG_PAGES.has(page) && (
        <ConfigManagementPage
          page={page as ConfigPageId}
          programs={programs}
          plans={plans}
          terms={terms}
          campuses={campuses}
          onSaveProgram={upsertProgram}
          onSavePlan={upsertPlan}
          onSaveTerm={upsertTerm}
          onSaveCampus={upsertCampus}
          onNotify={notify}
        />
      )}

      {page === 'System Administration' && (
        <SystemAdminPage
          settings={settings}
          onSaveSettings={setSettings}
          onNotify={notify}
        />
      )}

      {WORKSPACE_PAGES.has(page) && (
        <WorkspaceModulePage
          page={page as WorkspacePageId}
          rows={getRows(page as WorkspacePageId)}
          onUpsertRow={upsertRow}
          onPrependRow={prependRow}
          onNotify={notify}
        />
      )}

      <Footer />
    </main>
  );

  return (
    <>
      <Header
        navLayout={navLayout}
        uiVersion={uiVersion}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        onToggleNavLayout={() =>
          setNavLayout((prev) => (prev === 'top' ? 'side' : 'top'))
        }
        onChangeUiVersion={(nextVersion) => {
          setUiVersion(nextVersion);
          notify(
            nextVersion === 'previous'
              ? 'Switched to Previous calm light layout'
              : 'Switched to New SP Jain branded layout',
          );
        }}
        onNotify={notify}
        onOpenAccount={() => setModal({ type: 'my-account' })}
        showNotificationIndicator={settings.notifications}
      />

      {navLayout === 'top' ? (
        <>
          <Navbar currentPage={page} onNavigate={(next) => navigate(next)} />
          {mainContent}
        </>
      ) : (
        <div className="side-shell">
          <SidebarNav currentPage={page} onNavigate={(next) => navigate(next)} />
          {mainContent}
        </div>
      )}

      {mobileMenuOpen && (
        <MobileNavDrawer
          currentPage={page}
          onNavigate={(next) => navigate(next)}
          onClose={() => setMobileMenuOpen(false)}
        />
      )}

      {newAppDrawerOpen && (
        <NewApplicationDrawer
          onClose={() => setNewAppDrawerOpen(false)}
          onCreateAndFill={handleCreateApplication}
        />
      )}

      <AppModals modal={modal} onClose={() => setModal(null)} />

      <Toast message={toast} onDismiss={dismiss} />
    </>
  );
}

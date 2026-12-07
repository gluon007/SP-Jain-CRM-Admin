import { useEffect, useState } from 'react';
import { CONFIG_PAGES, WORKSPACE_PAGES } from './data/navigation';
import { DEFAULT_SYSTEM_SETTINGS } from './data/seedData';
import {
  useApplicationsStore,
  useConfigStore,
  usePaymentsStore,
  useToast,
  useWorkspaceStore,
} from './hooks';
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
import {
  Footer,
  Header,
  MobileNavDrawer,
  Navbar,
  PageHeader,
  SidebarNav,
} from './components/layout';
import { AppModals } from './components/modals/AppModals';
import { Toast } from './components/ui';
import { SystemAdminPage } from './features/admin';
import {
  ApplicationDetailsPage,
  ApplicationsPage,
  exportApplicationsCsv,
  NewApplicationDrawer,
} from './features/applications';
import { ConfigManagementPage } from './features/config';
import { DashboardPage } from './features/dashboard';
import { PaymentsPage } from './features/payments';
import { WorkspaceModulePage } from './features/workspace';

export default function App() {
  const [page, setPage] = useState<PageId>('Dashboard');
  const [navLayout, setNavLayout] = useState<NavLayout>('top');
  const [uiVersion, setUiVersion] = useState<UiVersion>('v3');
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
    exportApplicationsCsv(rowsToExport);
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
          const labels: Record<UiVersion, string> = {
            v1: 'Switched to Theme v1 (Classic Light)',
            v2: 'Switched to Theme v2 (Royal Blue & Amber)',
            v3: 'Switched to Theme v3 (SP Jain Modern)',
          };
          notify(labels[nextVersion]);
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

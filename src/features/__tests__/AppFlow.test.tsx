import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../App';

const EXPECTED_TABLE_HEADERS = [
  'S.No',
  'View',
  'Update',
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
];

describe('SP Jain Admissions CRM workflows', () => {
  it('renders calm dashboard with live KPIs, intuitive pipeline + program pills, and drills down to Registration Details', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Admissions overview' })).toBeInTheDocument();
    const kpiRegion = screen.getByRole('region', { name: 'Key performance indicators' });
    expect(within(kpiRegion).getByText('Total registrations')).toBeInTheDocument();
    expect(within(kpiRegion).getByText('Fee payments paid')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Application pipeline' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Needs attention' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Recent registrations' })).toBeInTheDocument();

    // Dashboard summary table has 6 calm columns (not all 23)
    expect(screen.queryByRole('columnheader', { name: 'Postal Code' })).not.toBeInTheDocument();

    // Clicking a program pill drills directly into filtered Registration Details
    await user.click(screen.getByRole('button', { name: /MGB/i }));
    expect(screen.getByRole('heading', { name: 'Registration Details' })).toBeInTheDocument();
    expect((screen.getByLabelText('Select Program') as HTMLSelectElement).value).toBe('MGB');
    expect(screen.getByText('6 applications')).toBeInTheDocument();

    // Full 23 registration columns render on Registration Details
    for (const header of EXPECTED_TABLE_HEADERS) {
      expect(
        screen.getByRole('columnheader', {
          name: new RegExp(`^${header.replace(/[()]/g, '\\$&')}`),
        }),
      ).toBeInTheDocument();
    }

    // Return Home and verify Drafts pipeline stage filters to 8 Draft applications
    await user.click(screen.getByRole('button', { name: 'Home' }));
    await user.click(screen.getByRole('button', { name: /^Drafts\s+8/i }));
    expect((screen.getByLabelText('Filter status') as HTMLSelectElement).value).toBe('Draft');
    expect(screen.getByText('8 applications')).toBeInTheDocument();

    // Return Home and verify View submitted CTA filters to Submitted
    await user.click(screen.getByRole('button', { name: 'Home' }));
    await user.click(screen.getByRole('button', { name: 'View submitted' }));
    expect((screen.getByLabelText('Filter status') as HTMLSelectElement).value).toBe('Submitted');
    expect(screen.getByText('7 applications')).toBeInTheDocument();
  });

  it('closes navbar dropdown on outside click and closes modal on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Admissions' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();

    await user.click(screen.getByRole('heading', { name: 'Admissions overview' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Priya Menon/i }));
    expect(screen.getByRole('dialog', { name: 'My account' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'My account' })).not.toBeInTheDocument();
  });

  it('supports unified modern search, advanced filters, filter chips, and Clear all', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Admissions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Registration Details' }));

    expect(
      screen.getByText('Support required record validated only for Country India.'),
    ).toBeInTheDocument();

    // Omni-search filters by email directly
    await user.type(screen.getByLabelText('Search applications'), 'ananya.sharma@example.com');
    expect(screen.getByText('1 applications')).toBeInTheDocument();

    // Clear all resets via chip bar
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(screen.getByText('16 applications')).toBeInTheDocument();

    // Filter by Program inline & open More filters for Admission Cycle
    await user.selectOptions(screen.getByLabelText('Select Program'), 'MGB');
    expect(screen.getByText('6 applications')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /More filters/i }));
    expect(screen.getByLabelText('Admission Cycle')).toBeInTheDocument();
    expect(screen.getByLabelText('PS Appl-No')).toBeInTheDocument();
  });

  it('scopes Select all to filtered rows and offers Export selected without reviewer assignment', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Admissions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Registration Details' }));

    const searchInput = screen.getByLabelText('Search applications');
    await user.type(searchInput, 'NoSuchApplicant');

    const selectAll = screen.getByLabelText('Select all') as HTMLInputElement;
    expect(selectAll.checked).toBe(false);
    expect(selectAll.disabled).toBe(true);

    await user.clear(searchInput);
    await user.type(searchInput, 'Ananya');

    await user.click(screen.getByLabelText('Select Ananya Sharma'));
    expect(screen.getByRole('button', { name: /Export 1 selected/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Assign 1 selected/i })).not.toBeInTheDocument();

    await user.clear(searchInput);
    const ananyaRow = screen.getByText('Ananya').closest('tr')!;
    await user.click(within(ananyaRow).getByRole('button', { name: 'View' }));
    expect(screen.queryByRole('button', { name: /Change reviewer/i })).not.toBeInTheDocument();
  });

  it('renders 6 FDS registration tabs without left sidebar and renders formal print dossier', async () => {
    const user = userEvent.setup();
    render(<App />);

    const ananyaRow = screen.getByText('Ananya Sharma').closest('tr')!;
    await user.click(within(ananyaRow).getByRole('button', { name: 'View' }));
    expect(screen.getByRole('heading', { name: 'Application Details' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'User Details' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Sections' })).not.toBeInTheDocument();

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(6);

    const personalTab = screen.getByRole('tab', { name: /Personal/i });
    const eduTab = screen.getByRole('tab', { name: /Academic/i });

    // Only Personal tab is active initially
    expect(personalTab).toHaveAttribute('aria-selected', 'true');
    expect(eduTab).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByText('Step 1: Personal Details')).toBeInTheDocument();
    expect(within(screen.getByRole('tabpanel')).getByText('Passport / ID Number')).toBeInTheDocument();

    // Clicking Academic switches to Step 2: Educational Details (academics, certificates, tests)
    await user.click(eduTab);
    expect(eduTab).toHaveAttribute('aria-selected', 'true');
    expect(personalTab).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByText('Step 2: Educational Details')).toBeInTheDocument();
    expect(
      within(screen.getByRole('tabpanel')).queryByText('Passport / ID Number'),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText('Post-Graduation Details').length).toBeGreaterThanOrEqual(1);

    // Formal print dossier matches exact authoritative form sections & system fields (§2, §3, §6, §7)
    const printSheet = screen.getByRole('article', { name: 'Printable User Details' });
    expect(within(printSheet).getByText('Personal')).toBeInTheDocument();
    expect(within(printSheet).getByText('Academic')).toBeInTheDocument();
    expect(within(printSheet).getByText('References')).toBeInTheDocument();
    expect(within(printSheet).getByText('Singapore Standard Time (SGT)')).toBeInTheDocument();
    expect(printSheet.querySelectorAll('.print-section-head')).toHaveLength(7);
    expect(printSheet.querySelectorAll('.print-chip-yes').length).toBeGreaterThanOrEqual(1);
    expect(printSheet.querySelectorAll('.print-chip-no').length).toBeGreaterThanOrEqual(1);
    expect(printSheet.querySelectorAll('.print-row-inline').length).toBeGreaterThanOrEqual(1);

    // Edit mode, Print & Save, and forbidden legacy fields stay absent from PDF (§7)
    await user.click(personalTab);
    await user.click(screen.getByRole('button', { name: 'Edit record' }));
    await user.selectOptions(screen.getByLabelText('Gender'), 'Female');
    const psInput = screen.getByLabelText('PS Application Number');
    await user.clear(psInput);
    await user.type(psInput, 'PS998877');
    await user.click(screen.getByRole('button', { name: /Download \/ Print PDF/i }));

    expect(screen.getAllByText('Female').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('PS998877').length).toBeGreaterThanOrEqual(1);
    expect(
      within(screen.getByRole('region', { name: 'Applicant summary' })).getByText('PS998877'),
    ).toBeInTheDocument();
    expect(within(printSheet).queryByText('PS998877')).not.toBeInTheDocument();
    expect(within(printSheet).queryByText(/Employee ID/i)).not.toBeInTheDocument();
    expect(within(printSheet).queryByText(/Class Session/i)).not.toBeInTheDocument();
    expect(within(printSheet).queryByText(/PS Application Number/i)).not.toBeInTheDocument();
    expect(within(printSheet).queryByText(/Visa ID/i)).not.toBeInTheDocument();
    expect(within(printSheet).getByText(/ONLINE APPLICATION DETAILS/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Preview PDF/i }));
    const previewDialog = screen.getByRole('dialog', { name: 'SP Jain PDF Export Preview' });
    expect(
      within(previewDialog).getByRole('img', { name: 'SP Jain School of Global Management' }),
    ).toBeInTheDocument();
    expect(within(previewDialog).getByRole('heading', { name: 'Ananya Sharma' })).toBeInTheDocument();
    expect(previewDialog.querySelector('.print-watermark')).toBeInTheDocument();
    await user.click(within(previewDialog).getByRole('button', { name: /Download \/ Print PDF/i }));
    await user.click(within(previewDialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog', { name: 'SP Jain PDF Export Preview' })).not.toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /Accept application/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Reject application/i })).not.toBeInTheDocument();

    const noteInput = screen.getByLabelText('Review notes');
    await user.type(noteInput, 'Strong academic background');
    await user.click(screen.getByRole('button', { name: 'Add note' }));
    expect(screen.getByText('Strong academic background')).toBeInTheDocument();
  });

  it('opens User Details directly in Edit mode when clicking table Edit action', async () => {
    const user = userEvent.setup();
    render(<App />);

    const aaravRow = screen.getByText('Aarav Mehta').closest('tr')!;
    await user.click(within(aaravRow).getByRole('button', { name: 'Edit' }));

    expect(screen.getByText('Editing')).toBeInTheDocument();
    expect(screen.getByLabelText('Marital Status')).toBeInTheDocument();
  });

  it('creates a new application via side drawer and redirects directly to form filling', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Admissions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Registration Details' }));
    await user.click(screen.getByRole('button', { name: /New application/i }));

    // Opens right-side overlay drawer while staying over Registration Details
    const newAppDrawer = screen.getByRole('dialog', { name: 'New Application' });
    expect(screen.getByRole('heading', { name: 'Registration Details' })).toBeInTheDocument();

    await user.type(within(newAppDrawer).getByLabelText('Applicant name'), 'Kabir Verma');
    await user.type(
      within(newAppDrawer).getByLabelText('Email address'),
      'kabir.verma@example.com',
    );
    await user.click(within(newAppDrawer).getByRole('button', { name: 'Create & Fill Form' }));

    // Redirects straight into Application Details in Editing mode to fill out the form
    expect(screen.queryByRole('dialog', { name: 'New Application' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Application Details' })).toBeInTheDocument();
    expect(screen.getByText('Editing')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Applicant summary' })).getByRole('heading', {
        name: 'Kabir Verma',
      }),
    ).toBeInTheDocument();

    const psInput = screen.getByLabelText('PS Application Number');
    await user.clear(psInput);
    await user.type(psInput, 'PS445566');
    await user.click(screen.getByRole('button', { name: 'Save Record' }));

    expect(screen.getByText('Read-only')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Applicant summary' })).getByText('PS445566'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Back to applications/i }));
    const kabirRow = screen.getByText('Kabir').closest('tr')!;
    expect(within(kabirRow).getByText('Verma')).toBeInTheDocument();
  });

  it('manages Payment Details filters, channel tabs, and status reconciliation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Admissions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Payments' }));

    expect(screen.getByText('Mehek Jangid')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Payment (MGB/GMBA-IND)' }));
    expect(screen.getByText('Mehek Jangid')).toBeInTheDocument();
    expect(screen.queryByText('Divya Badheka')).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Payment Details' }));
    await user.type(screen.getByLabelText('Search payments'), 'F000000036956');
    expect(screen.getByText('Mehek Jangid')).toBeInTheDocument();
    expect(screen.queryByText('Arunya Pandey')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear Filter' }));
    await user.selectOptions(screen.getByLabelText('Payment Status'), 'Pending');
    await user.click(screen.getByText('Arunya Pandey'));

    const payModal = screen.getByRole('dialog', { name: 'Payment detail' });
    await user.click(within(payModal).getByRole('button', { name: 'Mark paid (Y)' }));
    await user.click(within(payModal).getByRole('button', { name: 'Close' }));

    await user.click(screen.getByRole('button', { name: 'Clear Filter' }));
    const arunyaRow = screen.getByText('Arunya Pandey').closest('tr')!;
    expect(within(arunyaRow).getByText('Y')).toBeInTheDocument();
  });

  it('manages Active/Inactive Configuration modules (Programs, Plans, Terms, Campuses)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Configuration' }));
    await user.click(screen.getByRole('menuitem', { name: 'Programs' }));

    // Side overlay drawer is hidden until clicking Add new program
    expect(screen.queryByRole('dialog', { name: 'NEW PROGRAM' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Add new program/i }));
    const progDrawer = screen.getByRole('dialog', { name: 'NEW PROGRAM' });

    await user.type(within(progDrawer).getByLabelText('Program Name'), 'EMBA');
    await user.type(within(progDrawer).getByLabelText('Description'), 'Executive MBA');
    await user.click(within(progDrawer).getByRole('button', { name: 'Submit' }));
    expect(screen.getByText('Executive MBA')).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'NEW PROGRAM' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Configuration' }));
    await user.click(screen.getByRole('menuitem', { name: 'Plans' }));
    expect(screen.getByText('BBA_ENTR')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Add new plan/i }));
    expect(screen.getByRole('dialog', { name: 'NEW PLAN' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'NEW PLAN' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Configuration' }));
    await user.click(screen.getByRole('menuitem', { name: 'Terms' }));
    expect(screen.getByText('2018 DR Jan - Apr')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Add new term/i }));
    expect(screen.getByRole('dialog', { name: 'ADD NEW TERM' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Configuration' }));
    await user.click(screen.getByRole('menuitem', { name: 'Campuses' }));
    await user.type(screen.getByLabelText('Enter Term'), '1860');
    expect(screen.getByText('1860')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Add new campus/i }));
    expect(screen.getByRole('dialog', { name: 'NEW CAMPUS MAPPING' })).toBeInTheDocument();
  });

  it('persists workspace updates across page navigation and manages Logs & Admin settings', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Admissions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Documents' }));

    await user.click(screen.getByText('Aarav Mehta'));
    const docModal = screen.getByRole('dialog', { name: 'Documents detail' });

    await user.click(within(docModal).getByRole('button', { name: 'Reject document' }));
    await user.click(within(docModal).getByRole('button', { name: 'Confirm action' }));
    expect(screen.getByText('Enter a reason before confirming')).toBeInTheDocument();

    await user.type(within(docModal).getByLabelText('Review comment'), 'Blurry scan');
    await user.click(within(docModal).getByRole('button', { name: 'Confirm action' }));
    await user.click(within(docModal).getByRole('button', { name: 'Close' }));

    await user.click(screen.getByRole('button', { name: 'Home' }));
    await user.click(screen.getByRole('button', { name: 'Admissions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Documents' }));
    expect(
      within(screen.getByText('Aarav Mehta').closest('tr')!).getByText('Rejected'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Administration' }));
    await user.click(screen.getByRole('menuitem', { name: 'Logs & Utilities' }));
    await user.click(screen.getByRole('button', { name: 'Simulate bulk push' }));
    const pushModal = screen.getByRole('dialog', { name: 'Simulate Salesforce bulk push' });
    await user.click(within(pushModal).getByRole('button', { name: 'Run simulation' }));
    expect(screen.getByText('Simulated Salesforce bulk push')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Administration' }));
    await user.click(screen.getByRole('menuitem', { name: 'System Administration' }));
    const toggle = screen.getByLabelText(/Show demo notification indicators/i);
    await user.click(toggle);
    await user.click(screen.getByRole('button', { name: 'Save preferences' }));
    expect(screen.queryByLabelText('Notifications')).not.toBeInTheDocument();
  });

  it('switches between top nav and side nav and supports 10/20/50/100 rows per page', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Initially top nav
    expect(screen.getByRole('main')).toHaveClass('main-top-nav');
    expect(screen.queryByRole('complementary', { name: 'Sidebar navigation' })).not.toBeInTheDocument();

    // Switch to side nav
    await user.click(screen.getByRole('button', { name: /Switch to side nav/i }));
    expect(screen.getByRole('main')).toHaveClass('main-side-nav');
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar navigation' });
    expect(sidebar).toBeInTheDocument();

    // Navigate via sidebar to Registration Details and verify rows-per-page options
    await user.click(within(sidebar).getByRole('button', { name: 'Registration Details' }));
    const rowsSelect = screen.getByLabelText('Rows per page') as HTMLSelectElement;
    expect(Array.from(rowsSelect.options).map((o) => o.value)).toEqual(['10', '20', '50', '100']);

    await user.selectOptions(rowsSelect, '50');
    expect(rowsSelect.value).toBe('50');

    // Switch back to top nav
    await user.click(screen.getByRole('button', { name: /Switch to top nav/i }));
    expect(screen.getByRole('main')).toHaveClass('main-top-nav');
    expect(screen.queryByRole('complementary', { name: 'Sidebar navigation' })).not.toBeInTheDocument();
  });

  it('switches cleanly between Theme v1, Theme v2, and Theme v3', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.dataset.uiVersion).toBe('v3');
    const themeSelect = screen.getByLabelText('Theme') as HTMLSelectElement;
    expect(Array.from(themeSelect.options).map((o) => o.value)).toEqual(['v1', 'v2', 'v3']);
    expect(themeSelect.value).toBe('v3');
    expect(screen.queryByText(/A clear view of your admissions pipeline/i)).not.toBeInTheDocument();

    await user.selectOptions(themeSelect, 'v1');
    expect(document.documentElement.dataset.uiVersion).toBe('v1');
    expect(themeSelect.value).toBe('v1');

    await user.selectOptions(themeSelect, 'v2');
    expect(document.documentElement.dataset.uiVersion).toBe('v2');
    expect(themeSelect.value).toBe('v2');

    await user.selectOptions(themeSelect, 'v3');
    expect(document.documentElement.dataset.uiVersion).toBe('v3');
    expect(themeSelect.value).toBe('v3');
  });

  it('opens and navigates via mobile slide-over menu drawer', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    const mobileMenu = screen.getByRole('dialog', { name: 'Mobile navigation' });
    expect(mobileMenu).toBeInTheDocument();

    await user.click(within(mobileMenu).getByRole('button', { name: 'Payments' }));
    expect(screen.queryByRole('dialog', { name: 'Mobile navigation' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Payments' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    expect(screen.getByRole('dialog', { name: 'Mobile navigation' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Mobile navigation' })).not.toBeInTheDocument();
  });
});

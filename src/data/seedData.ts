import type {
  ApplicationRecord,
  IconName,
  SystemSettings,
  WorkspacePageId,
  WorkspaceRow,
} from '../types/crm';

export const PROGRAMS = [
  'Master of Global Business',
  'Global MBA',
  'Bachelor of Business Administration',
] as const;

export const CAMPUSES = ['Dubai', 'Singapore', 'Sydney', 'Mumbai'] as const;

export const REVIEWERS = ['Priya Menon', 'Rahul Desai', 'Unassigned'] as const;

export const APPLICATION_STATUS_FILTERS = [
  'All',
  'Submitted',
  'Pending Documents',
  'Draft',
] as const;

const SAMPLE_APPLICANTS = [
  'Aarav Mehta',
  'Ananya Sharma',
  'Rohan Kapoor',
  'Ishita Patel',
  'Vivaan Shah',
  'Diya Nair',
  'Arjun Malhotra',
  'Sana Ahmed',
  'Devansh Joshi',
  'Meera Krishnan',
  'Reyansh Kulkarni',
  'Tara Bhatia',
  'Aditi Deshmukh',
  'Pranav Iyer',
  'Naina Reddy',
  'Zoya Khan',
] as const;

const INITIAL_STATUSES: ApplicationRecord['status'][] = [
  'Submitted',
  'Submitted',
  'Submitted',
  'Submitted',
  'Pending Documents',
  'Submitted',
  'Submitted',
  'Submitted',
  'Draft',
  'Draft',
  'Draft',
  'Draft',
  'Draft',
  'Draft',
  'Draft',
  'Draft',
];

const PROGRAM_CODES: Record<string, string> = {
  'Master of Global Business': 'MGB',
  'Global MBA': 'GMBA',
  'Bachelor of Business Administration': 'BBA',
};

const ADMISSION_CYCLES: Record<string, string> = {
  MGB: 'MGB - February 2027',
  GMBA: 'GMBA - October 2026',
  BBA: 'BBA - January 2027',
};

const SAMPLE_GEO = [
  { country: 'India', nationality: 'Indian', state: 'Maharashtra', city: 'Mumbai', postalCode: '400001' },
  { country: 'India', nationality: 'Indian', state: 'Telangana', city: 'Hyderabad', postalCode: '500016' },
  { country: 'India', nationality: 'Indian', state: 'Haryana', city: 'Gurgaon', postalCode: '122101' },
  { country: 'Australia', nationality: 'Australian', state: 'New South Wales', city: 'Sydney', postalCode: '2000' },
  { country: 'India', nationality: 'Indian', state: 'Karnataka', city: 'Bengaluru', postalCode: '560001' },
  { country: 'India', nationality: 'Indian', state: 'Gujarat', city: 'Ahmedabad', postalCode: '380015' },
  { country: 'Singapore', nationality: 'Singaporean', state: 'NA', city: 'Singapore', postalCode: '238823' },
  { country: 'UAE', nationality: 'Indian', state: 'Dubai', city: 'Dubai', postalCode: '500001' },
] as const;

export const INITIAL_APPLICATIONS: ApplicationRecord[] = SAMPLE_APPLICANTS.map((name, i) => {
  const [firstName, ...rest] = name.split(' ');
  const lastName = rest.join(' ');
  const program = PROGRAMS[i % 3];
  const programCode = PROGRAM_CODES[program] ?? 'MGB';
  const geo = SAMPLE_GEO[i % SAMPLE_GEO.length];
  const status = INITIAL_STATUSES[i];
  const isComplete = status === 'Submitted';
  const hasGeneratedIds = i === 3 || i === 6;

  return {
    id: `SPJ-2025-${1048 + i}`,
    userId: `A${firstName.slice(0, 3)}${213308 - i}`,
    firstName,
    lastName,
    name,
    email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
    contact: `+9198201122${30 + i}`,
    program,
    programCode,
    admissionCycle: ADMISSION_CYCLES[programCode] ?? `${programCode} - 2027`,
    campus: CAMPUSES[i % 3],
    country: geo.country,
    nationality: geo.nationality,
    state: geo.state,
    city: geo.city,
    postalCode: geo.postalCode,
    date: `${18 - i} Jun 2025`,
    submittedTime: '10:42 AM',
    supportReq: geo.country === 'India' ? (i % 2 === 0 ? 'Yes' : 'No') : '0',
    applicationStatus: isComplete ? 'Completed' : 'Incompleted',
    source: 'Website',
    progress: hasGeneratedIds ? 100 : status === 'Submitted' ? 66.7 : 33.4,
    applicationNumber: isComplete ? `000002013${50 + i}` : '',
    psApplicationNumber: hasGeneratedIds ? `PS000201${40 + i}` : 'Not Generated',
    emplId: hasGeneratedIds ? `000002009${40 + i}` : '',
    status,
    reviewer: REVIEWERS[i % 3],
    notes: [],
  };
});

export { USER_DETAIL_SECTIONS, createUserDetails } from './applicationDetails';

export const WORKSPACE_USER_NAMES = [
  'Priya Menon',
  'Rahul Desai',
  'Neha Rao',
  'David Chen',
] as const;

const DOC_TYPES = [
  'Passport copy',
  'Graduation transcript',
  'Personal statement',
  'English proficiency certificate',
] as const;

export function createWorkspaceSeed(page: WorkspacePageId): WorkspaceRow[] {
  const sourceNames =
    page === 'Users & Access' ? [...WORKSPACE_USER_NAMES] : [...SAMPLE_APPLICANTS];

  return sourceNames.map((name, i) => {
    const id = `DEMO-${page.slice(0, 3).toUpperCase()}-${1001 + i}`;
    const appRef = `SPJ-2025-${1048 + i}`;
    const date = `${18 - i} Jun 2025, 10:42 AM`;

    switch (page) {
      case 'Documents':
        return {
          id,
          name,
          detail: DOC_TYPES[i % DOC_TYPES.length],
          extra: appRef,
          status: ['Pending', 'Verified', 'Rejected'][i % 3],
          date,
        };
      case 'Details Update':
        return {
          id,
          name,
          detail: 'Contact email',
          extra: appRef,
          status: ['Pending', 'Approved', 'Rejected'][i % 3],
          date,
        };
      case 'Logs & Utilities':
        return {
          id,
          name,
          detail: [
            'Application submitted',
            'Document verified',
            'Salesforce sync retry',
            'Reviewer assigned',
          ][i % 4],
          extra: appRef,
          status: ['Info', 'Info', 'Warning', 'Info'][i % 4],
          date,
        };
      case 'Users & Access':
        return {
          id,
          name,
          detail: [
            'Admissions administrator',
            'Application reviewer',
            'Document reviewer',
            'Read-only observer',
          ][i % 4],
          extra: appRef,
          status: 'Active',
          date,
        };
    }
  });
}

export const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  name: 'SP Jain Admissions — Demo',
  email: 'admissions@example.com',
  notifications: true,
};

export interface DashboardMetricCard {
  label: string;
  value: string;
  trend: string;
  sub: string;
  icon: IconName;
  toneClass: 'mi0' | 'mi1' | 'mi2' | 'mi3';
  trendClass: 'green-text' | 'gold-text';
}

export const DASHBOARD_METRICS: DashboardMetricCard[] = [
  {
    label: 'Total applications',
    value: '1,248',
    trend: '+12.8%',
    sub: 'vs. previous intake',
    icon: 'file',
    toneClass: 'mi0',
    trendClass: 'green-text',
  },
  {
    label: 'Pending documents',
    value: '186',
    trend: '32 new',
    sub: 'in the last 7 days',
    icon: 'clock',
    toneClass: 'mi1',
    trendClass: 'green-text',
  },
  {
    label: 'Decisions pending',
    value: '64',
    trend: '18 priority',
    sub: 'awaiting a final decision',
    icon: 'file',
    toneClass: 'mi2',
    trendClass: 'gold-text',
  },
  {
    label: 'Offers accepted',
    value: '342',
    trend: '+8.4%',
    sub: 'vs. previous intake',
    icon: 'check',
    toneClass: 'mi3',
    trendClass: 'green-text',
  },
];

export const PIPELINE_STAGES = [
  { label: 'Submitted', count: '412', dotClass: 'navy' },
  { label: 'Decision pending', count: '64', dotClass: 'gold-dot' },
  { label: 'Accepted', count: '342', dotClass: 'green-dot' },
  { label: 'Other', count: '244', dotClass: 'gray-dot' },
] as const;

export const RECENT_ACTIVITY = [
  {
    title: 'Offer accepted',
    description: 'Ishita Patel accepted the admission offer.',
    time: '12 minutes ago',
    icon: 'check' as IconName,
  },
  {
    title: 'Application assigned',
    description: 'Aarav Mehta assigned to Priya Menon.',
    time: '38 minutes ago',
    icon: 'file' as IconName,
  },
  {
    title: 'Documents submitted',
    description: 'Rohan Kapoor uploaded supporting documents.',
    time: '1 hour ago',
    icon: 'file' as IconName,
  },
  {
    title: 'Application received',
    description: 'A new Global MBA application was submitted.',
    time: '2 hours ago',
    icon: 'plus' as IconName,
  },
] as const;

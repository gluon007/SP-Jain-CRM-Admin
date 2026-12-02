import type {
  ActiveInactiveStatus,
  CampusConfigRow,
  CareerCode,
  ConfigPageId,
  PlanConfigRow,
  ProgramConfigRow,
  TermConfigRow,
} from '../../types/crm';

export type EditableConfigRow =
  | { kind: 'Programs'; row: ProgramConfigRow }
  | { kind: 'Plans'; row: PlanConfigRow }
  | { kind: 'Terms'; row: TermConfigRow }
  | { kind: 'Campuses'; row: CampusConfigRow }
  | null;

export interface ConfigDraftInput {
  career: CareerCode;
  program: string;
  code: string;
  description: string;
  campus: string;
  status: ActiveInactiveStatus;
}

export interface ConfigModuleSpec {
  addButtonLabel: string;
  createHeading: string;
  hasNewBadge: boolean;
  codeLabel: string;
  codePlaceholder: string;
  searchAriaLabel: string;
  searchPlaceholder: string;
  headers: string[];
  csvFilename: string;
}

export const CONFIG_MODULE_SPECS: Record<ConfigPageId, ConfigModuleSpec> = {
  Programs: {
    addButtonLabel: 'Add new program',
    createHeading: 'NEW PROGRAM',
    hasNewBadge: true,
    codeLabel: 'Program Name',
    codePlaceholder: 'e.g. MGB',
    searchAriaLabel: 'Search Programs',
    searchPlaceholder: 'Search programs…',
    headers: ['S.No', 'Action', 'Program code', 'Program Description', 'Career', 'Status'],
    csvFilename: 'programs.csv',
  },
  Plans: {
    addButtonLabel: 'Add new plan',
    createHeading: 'NEW PLAN',
    hasNewBadge: true,
    codeLabel: 'Plan Code',
    codePlaceholder: 'e.g. BBA_FIN',
    searchAriaLabel: 'Search Plans',
    searchPlaceholder: 'Search plans…',
    headers: ['S.No', 'Action', 'Plan code', 'Plan Description', 'Program', 'Status'],
    csvFilename: 'plans.csv',
  },
  Terms: {
    addButtonLabel: 'Add new term',
    createHeading: 'ADD NEW TERM',
    hasNewBadge: false,
    codeLabel: 'Term Code',
    codePlaceholder: 'e.g. 2701',
    searchAriaLabel: 'Search Terms',
    searchPlaceholder: 'Search terms…',
    headers: ['S.No', 'Action', 'Career', 'Term Description', 'Term Code', 'Program', 'Status'],
    csvFilename: 'terms.csv',
  },
  Campuses: {
    addButtonLabel: 'Add new campus',
    createHeading: 'NEW CAMPUS MAPPING',
    hasNewBadge: false,
    codeLabel: 'Term',
    codePlaceholder: 'e.g. 2701',
    searchAriaLabel: 'Enter Term',
    searchPlaceholder: 'Enter Term or Program…',
    headers: ['S.No', 'Action', 'Program', 'Campus', 'Career', 'Term', 'Status'],
    csvFilename: 'campuses.csv',
  },
};

export interface NormalizedConfigRow {
  id: string;
  primary: string;
  cells: string[];
  status: ActiveInactiveStatus;
  searchBlob: string;
  editable: NonNullable<EditableConfigRow>;
}

/** Normalizes any Configuration module collection into unified table/export rows. */
export function normalizeConfigRows(
  page: ConfigPageId,
  programs: ProgramConfigRow[],
  plans: PlanConfigRow[],
  terms: TermConfigRow[],
  campuses: CampusConfigRow[],
): NormalizedConfigRow[] {
  switch (page) {
    case 'Programs':
      return programs.map((row) => ({
        id: row.id,
        primary: row.programCode,
        cells: [row.description, row.career],
        status: row.status,
        searchBlob: `${row.programCode} ${row.description} ${row.career}`.toLowerCase(),
        editable: { kind: 'Programs', row },
      }));
    case 'Plans':
      return plans.map((row) => ({
        id: row.id,
        primary: row.planCode,
        cells: [row.description, row.program],
        status: row.status,
        searchBlob: `${row.planCode} ${row.description} ${row.program}`.toLowerCase(),
        editable: { kind: 'Plans', row },
      }));
    case 'Terms':
      return terms.map((row) => ({
        id: row.id,
        primary: '',
        cells: [row.career, row.termDescription, row.termCode, row.program],
        status: row.status,
        searchBlob: `${row.termCode} ${row.termDescription} ${row.program} ${row.career}`.toLowerCase(),
        editable: { kind: 'Terms', row },
      }));
    case 'Campuses':
      return campuses.map((row) => ({
        id: row.id,
        primary: row.program,
        cells: [row.campus, row.career, row.term],
        status: row.status,
        searchBlob: `${row.term} ${row.program} ${row.campus}`.toLowerCase(),
        editable: { kind: 'Campuses', row },
      }));
  }
}

import type { ApplicationRecord } from '../../types/crm';
import { downloadCsv } from '../../utils/csv';

const APPLICATION_CSV_HEADERS = [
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
];

/** Downloads a CSV export of registration rows in SP Jain CRM column order. */
export function exportApplicationsCsv(rows: ApplicationRecord[]) {
  downloadCsv(
    'registration-details.csv',
    APPLICATION_CSV_HEADERS,
    rows.map((record, index) => [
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
}

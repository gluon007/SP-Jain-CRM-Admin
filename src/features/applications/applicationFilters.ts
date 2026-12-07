import type { ApplicationRecord } from '../../types/crm';
import { isDateInRange } from '../../utils/date';

export interface ApplicationFilterCriteria {
  query: string;
  psAppQuery: string;
  statusFilter: string;
  programFilter: string;
  cycleFilter: string;
  startDate: string;
  endDate: string;
  sortAsc: boolean;
}

/** Filters and optionally sorts applicant registration records for the table view. */
export function filterApplications(
  records: ApplicationRecord[],
  criteria: ApplicationFilterCriteria,
): ApplicationRecord[] {
  const term = criteria.query.trim().toLowerCase();
  const psTerm = criteria.psAppQuery.trim().toLowerCase();

  const matches = records.filter((record) => {
    if (term) {
      const searchable = [
        record.name,
        record.email,
        record.userId,
        record.applicationNumber,
        record.psApplicationNumber,
        record.id,
        record.programCode,
        record.city,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(term)) return false;
    }

    if (psTerm && !record.psApplicationNumber.toLowerCase().includes(psTerm)) {
      return false;
    }

    if (criteria.statusFilter !== 'All') {
      const matchesCompletion = record.applicationStatus === criteria.statusFilter;
      const matchesWorkflow = record.status === criteria.statusFilter;
      if (!matchesCompletion && !matchesWorkflow) return false;
    }

    if (criteria.programFilter !== 'All' && record.programCode !== criteria.programFilter) {
      return false;
    }

    if (criteria.cycleFilter !== 'All' && record.admissionCycle !== criteria.cycleFilter) {
      return false;
    }

    if (!isDateInRange(record.date, criteria.startDate, criteria.endDate)) {
      return false;
    }

    return true;
  });

  if (!criteria.sortAsc) return matches;
  return [...matches].sort((a, b) => a.name.localeCompare(b.name));
}

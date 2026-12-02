import { useCallback, useState } from 'react';
import { INITIAL_APPLICATIONS } from '../data/seedData';
import type {
  ApplicationRecord,
  ApplicationStatus,
  NewApplicationDraft,
} from '../types/crm';

export function useApplicationsStore() {
  const [records, setRecords] = useState<ApplicationRecord[]>(INITIAL_APPLICATIONS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeRecordId, setActiveRecordId] = useState<string>(INITIAL_APPLICATIONS[0].id);

  const activeRecord =
    records.find((record) => record.id === activeRecordId) ?? records[0];

  const toggleSelectAll = useCallback((visibleIds: string[], checked: boolean) => {
    setSelectedIds((prev) => {
      if (checked) {
        return Array.from(new Set([...prev, ...visibleIds]));
      }
      const visibleSet = new Set(visibleIds);
      return prev.filter((id) => !visibleSet.has(id));
    });
  }, []);

  const toggleRow = useCallback((id: string, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? Array.from(new Set([...prev, id])) : prev.filter((item) => item !== id),
    );
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const createApplication = useCallback(
    (draft: NewApplicationDraft, status: ApplicationStatus) => {
      const trimmedName = draft.name.trim();
      const [firstName = trimmedName, ...rest] = trimmedName.split(/\s+/);
      const lastName = rest.join(' ');
      const programCode =
        draft.program === 'Global MBA'
          ? 'GMBA'
          : draft.program === 'Bachelor of Business Administration'
            ? 'BBA'
            : 'MGB';
      const isSubmitted = status !== 'Draft';

      const newRecord: ApplicationRecord = {
        ...draft,
        id: `SPJ-DEMO-${Date.now()}`,
        userId: `A${firstName.slice(0, 3)}${String(Date.now()).slice(-6)}`,
        firstName,
        lastName,
        name: trimmedName,
        contact: '—',
        programCode,
        admissionCycle: `${programCode} - January 2027`,
        country: 'India',
        nationality: 'Indian',
        state: '—',
        city: '—',
        postalCode: '—',
        date: 'Today',
        submittedTime: 'Just now',
        supportReq: '0',
        applicationStatus: isSubmitted ? 'Completed' : 'Incompleted',
        source: 'Website',
        progress: isSubmitted ? 100 : 33.4,
        applicationNumber: '',
        psApplicationNumber: 'Not Generated',
        emplId: '',
        status,
        reviewer: 'Unassigned',
        notes: [],
      };
      setRecords((prev) => [newRecord, ...prev]);
      return newRecord;
    },
    [],
  );

  const addNote = useCallback((recordId: string, noteText: string) => {
    setRecords((prev) =>
      prev.map((record) => {
        if (record.id !== recordId) return record;
        const nextNote = {
          id: `NOTE-${Date.now()}`,
          author: 'Priya Menon',
          text: noteText,
          createdAt: 'Just now',
        };
        return { ...record, notes: [...(record.notes ?? []), nextNote] };
      }),
    );
  }, []);

  const updateRecord = useCallback(
    (recordId: string, updater: (record: ApplicationRecord) => ApplicationRecord) => {
      setRecords((prev) =>
        prev.map((record) => (record.id === recordId ? updater(record) : record)),
      );
    },
    [],
  );

  return {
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
  };
}

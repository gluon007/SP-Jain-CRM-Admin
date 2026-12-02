import { useCallback, useState } from 'react';
import {
  INITIAL_CAMPUSES,
  INITIAL_PLANS,
  INITIAL_PROGRAMS,
  INITIAL_TERMS,
} from '../data/legacyConfigData';
import type {
  CampusConfigRow,
  PlanConfigRow,
  ProgramConfigRow,
  TermConfigRow,
} from '../types/crm';

export function useConfigStore() {
  const [programs, setPrograms] = useState<ProgramConfigRow[]>(INITIAL_PROGRAMS);
  const [plans, setPlans] = useState<PlanConfigRow[]>(INITIAL_PLANS);
  const [terms, setTerms] = useState<TermConfigRow[]>(INITIAL_TERMS);
  const [campuses, setCampuses] = useState<CampusConfigRow[]>(INITIAL_CAMPUSES);

  const upsertProgram = useCallback((row: ProgramConfigRow) => {
    setPrograms((prev) =>
      prev.some((item) => item.id === row.id)
        ? prev.map((item) => (item.id === row.id ? row : item))
        : [row, ...prev],
    );
  }, []);

  const upsertPlan = useCallback((row: PlanConfigRow) => {
    setPlans((prev) =>
      prev.some((item) => item.id === row.id)
        ? prev.map((item) => (item.id === row.id ? row : item))
        : [row, ...prev],
    );
  }, []);

  const upsertTerm = useCallback((row: TermConfigRow) => {
    setTerms((prev) =>
      prev.some((item) => item.id === row.id)
        ? prev.map((item) => (item.id === row.id ? row : item))
        : [row, ...prev],
    );
  }, []);

  const upsertCampus = useCallback((row: CampusConfigRow) => {
    setCampuses((prev) =>
      prev.some((item) => item.id === row.id)
        ? prev.map((item) => (item.id === row.id ? row : item))
        : [row, ...prev],
    );
  }, []);

  return {
    programs,
    plans,
    terms,
    campuses,
    upsertProgram,
    upsertPlan,
    upsertTerm,
    upsertCampus,
  };
}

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

function useUpsertList<T extends { id: string }>(initialItems: T[]) {
  const [items, setItems] = useState<T[]>(initialItems);
  const upsert = useCallback((row: T) => {
    setItems((prev) =>
      prev.some((item) => item.id === row.id)
        ? prev.map((item) => (item.id === row.id ? row : item))
        : [row, ...prev],
    );
  }, []);
  return [items, upsert] as const;
}

export function useConfigStore() {
  const [programs, upsertProgram] = useUpsertList<ProgramConfigRow>(INITIAL_PROGRAMS);
  const [plans, upsertPlan] = useUpsertList<PlanConfigRow>(INITIAL_PLANS);
  const [terms, upsertTerm] = useUpsertList<TermConfigRow>(INITIAL_TERMS);
  const [campuses, upsertCampus] = useUpsertList<CampusConfigRow>(INITIAL_CAMPUSES);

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

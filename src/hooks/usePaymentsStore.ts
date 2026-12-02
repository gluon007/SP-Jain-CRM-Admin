import { useCallback, useState } from 'react';
import { INITIAL_PAYMENTS } from '../data/legacyConfigData';
import type { PaymentRecord } from '../types/crm';

export function usePaymentsStore() {
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);

  const updatePayment = useCallback((updated: PaymentRecord) => {
    setPayments((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }, []);

  return { payments, updatePayment };
}

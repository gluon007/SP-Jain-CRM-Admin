import { useMemo, useState } from 'react';
import { usePagination } from '../../hooks/usePagination';
import type { PaymentChannelTab, PaymentRecord, PaymentStatusCode } from '../../types/crm';
import { downloadCsv } from '../../utils/csv';
import { isDateInRange } from '../../utils/date';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { Modal } from '../../components/ui/Modal';
import { PaginationFooter } from '../../components/ui/PaginationFooter';

interface PaymentsPageProps {
  payments: PaymentRecord[];
  onUpdatePayment: (updated: PaymentRecord) => void;
  onNotify: (message: string) => void;
}

const CHANNEL_TABS: Array<{ id: PaymentChannelTab; label: string }> = [
  { id: 'all', label: 'Payment Details' },
  { id: 'mgb-gmba-ind', label: 'Payment (MGB/GMBA-IND)' },
  { id: 'payment-new', label: 'Payment NEW' },
];

export function PaymentsPage({
  payments,
  onUpdatePayment,
  onNotify,
}: PaymentsPageProps) {
  const [channel, setChannel] = useState<PaymentChannelTab>('all');
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatusCode>('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [activeRow, setActiveRow] = useState<PaymentRecord | null>(null);
  const [comment, setComment] = useState('');

  const programOptions = useMemo(
    () => ['All', ...new Set(payments.map((p) => p.program))],
    [payments],
  );

  const visiblePayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((row) => {
      if (channel !== 'all' && row.channel !== channel) return false;
      if (programFilter !== 'All' && row.program !== programFilter) return false;
      if (statusFilter !== 'All' && row.status !== statusFilter) return false;
      if (!isDateInRange(row.date, startDate, endDate)) return false;
      if (q) {
        const hay = `${row.name} ${row.applicationNo} ${row.transactionId} ${row.orderId} ${row.program} ${row.transactionDesc}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [payments, channel, search, programFilter, statusFilter, startDate, endDate]);

  const {
    page: safePage,
    pageSize,
    totalPages,
    startIndex,
    pagedItems: pagedPayments,
    setPage,
    changePageSize,
  } = usePagination(
    visiblePayments,
    `${channel}|${search}|${programFilter}|${statusFilter}|${startDate}|${endDate}`,
  );

  const dateFilterCount = (startDate.trim() ? 1 : 0) + (endDate.trim() ? 1 : 0);

  const handleClearFilter = () => {
    setSearch('');
    setProgramFilter('All');
    setStatusFilter('All');
    setStartDate('');
    setEndDate('');
  };

  const handleExport = () => {
    downloadCsv(
      'payment-details.csv',
      [
        'S.No',
        'Application No',
        'Name',
        'Program',
        'Currency Type',
        'Amount to be pay',
        'Transaction Id',
        'Transaction Desc',
        'Status',
        'Order Id',
        'Paid Amount',
        'Date',
      ],
      visiblePayments.map((r, index) => [
        index + 1,
        r.applicationNo,
        r.name,
        r.program,
        r.currencyType,
        r.amountToPay,
        r.transactionId,
        r.transactionDesc,
        r.status,
        r.orderId,
        r.paidAmount,
        r.date,
      ]),
    );
    onNotify('Payment records exported');
  };

  const handleStatusUpdate = (nextStatus: PaymentStatusCode) => {
    if (!activeRow) return;
    const updated: PaymentRecord = {
      ...activeRow,
      status: nextStatus,
      paidAmount: nextStatus === 'Y' ? activeRow.amountToPay : '0.000',
      orderId:
        nextStatus === 'Y' && !activeRow.orderId
          ? `ORD-${activeRow.transactionId.slice(-5)}`
          : activeRow.orderId,
      note: comment.trim() || `Marked as ${nextStatus}`,
    };
    onUpdatePayment(updated);
    setActiveRow(updated);
    setComment('');
    onNotify('Payment status updated');
  };

  return (
    <div className="reg-stack">
      <section className="panel">
        <div className="details-tabs" role="tablist" aria-label="Payment views">
          {CHANNEL_TABS.map((tab) => (
            <button
              type="button"
              role="tab"
              aria-selected={channel === tab.id}
              key={tab.id}
              className={channel === tab.id ? 'details-tab active' : 'details-tab'}
              onClick={() => setChannel(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="modern-toolbar">
          <div className="search modern-search">
            <Icon name="search" />
            <input
              aria-label="Search payments"
              placeholder="Search name, application no, transaction or order ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                ×
              </button>
            )}
          </div>

          <div className="modern-toolbar-controls">
            <select
              aria-label="Select Program"
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
            >
              {programOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All programs' : opt}
                </option>
              ))}
            </select>

            <select
              aria-label="Payment Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | PaymentStatusCode)}
            >
              <option value="All">All statuses</option>
              <option value="Y">Y (Paid)</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>

            <Button
              aria-expanded={showMoreFilters}
              onClick={() => setShowMoreFilters((prev) => !prev)}
            >
              Dates
              {dateFilterCount > 0 && <span className="filter-badge">{dateFilterCount}</span>}
            </Button>

            <Button onClick={handleExport}>
              <Icon name="export" size={15} /> Export Records in Excel
            </Button>

            <Button onClick={handleClearFilter}>Clear Filter</Button>
          </div>
        </div>

        {showMoreFilters && (
          <div className="advanced-filters compact-2">
            <div className="filter-field-group">
              <label htmlFor="pay-start">Enter Start Date</label>
              <input
                id="pay-start"
                placeholder="mm/dd/yyyy"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="filter-field-group">
              <label htmlFor="pay-end">Enter End Date</label>
              <input
                id="pay-end"
                placeholder="mm/dd/yyyy"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        )}

        <PaginationFooter
          summary={`${visiblePayments.length} payment records · Click a row to reconcile`}
          page={safePage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={changePageSize}
        />
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Application No</th>
                <th>Name</th>
                <th>Program</th>
                <th>Currency Type</th>
                <th>Amount to be pay</th>
                <th>Transaction Id</th>
                <th>Transaction Desc</th>
                <th>Status</th>
                <th>Order Id</th>
                <th>Paid Amount</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {pagedPayments.map((row, index) => (
                <tr
                  key={row.id}
                  onClick={() => {
                    setActiveRow(row);
                    setComment('');
                  }}
                >
                  <td>{startIndex + index + 1}</td>
                  <td>{row.applicationNo}</td>
                  <td>
                    <strong>{row.name}</strong>
                  </td>
                  <td>{row.program}</td>
                  <td>{row.currencyType}</td>
                  <td>{row.amountToPay}</td>
                  <td>{row.transactionId}</td>
                  <td>{row.transactionDesc}</td>
                  <td>
                    <Badge>{row.status}</Badge>
                  </td>
                  <td>{row.orderId || '—'}</td>
                  <td>{row.paidAmount || '—'}</td>
                  <td>{row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visiblePayments.length === 0 && (
            <div className="empty">No payment records match your filters.</div>
          )}
        </div>
      </section>

      {activeRow && (
        <Modal
          title="Payment detail"
          headerAction={<Button onClick={() => setActiveRow(null)}>Close</Button>}
          onClose={() => setActiveRow(null)}
        >
          <div className="modal-body">
            <h2>{activeRow.name}</h2>
            <p>
              Application No: {activeRow.applicationNo} · {activeRow.program}
            </p>
            <Badge>{activeRow.status}</Badge>

            <div className="comparison" style={{ marginTop: 14 }}>
              <div>
                <small>AMOUNT TO PAY</small>
                <h2>
                  {activeRow.currencyType} {activeRow.amountToPay}
                </h2>
              </div>
              <div>
                <small>TRANSACTION ID</small>
                <p>{activeRow.transactionId}</p>
              </div>
            </div>

            <p style={{ marginTop: 12 }}>
              Order Id: <strong>{activeRow.orderId || '—'}</strong> · Paid Amount:{' '}
              <strong>{activeRow.paidAmount || '0.000'}</strong> · Date: {activeRow.date}
            </p>

            <label>
              Reconciliation note
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a note for this payment update"
              />
            </label>

            {activeRow.note && <p>Last action: {activeRow.note}</p>}

            <div className="actions">
              {activeRow.status !== 'Y' && (
                <Button primary onClick={() => handleStatusUpdate('Y')}>
                  Mark paid (Y)
                </Button>
              )}
              {activeRow.status !== 'Failed' && (
                <Button onClick={() => handleStatusUpdate('Failed')}>Mark failed</Button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

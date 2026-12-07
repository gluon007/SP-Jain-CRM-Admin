import type { PaymentRecord, PaymentStatusCode } from '../../types/crm';
import { Badge, Button, Modal } from '../../components/ui';

interface PaymentDetailModalProps {
  record: PaymentRecord;
  comment: string;
  onCommentChange: (value: string) => void;
  onStatusUpdate: (nextStatus: PaymentStatusCode) => void;
  onClose: () => void;
}

/** Modal dialog for inspecting and reconciling an individual payment transaction. */
export function PaymentDetailModal({
  record,
  comment,
  onCommentChange,
  onStatusUpdate,
  onClose,
}: PaymentDetailModalProps) {
  return (
    <Modal
      title="Payment detail"
      headerAction={<Button onClick={onClose}>Close</Button>}
      onClose={onClose}
    >
      <div className="modal-body">
        <h2>{record.name}</h2>
        <p>
          Application No: {record.applicationNo} · {record.program}
        </p>
        <Badge>{record.status}</Badge>

        <div className="comparison" style={{ marginTop: 14 }}>
          <div>
            <small>AMOUNT TO PAY</small>
            <h2>
              {record.currencyType} {record.amountToPay}
            </h2>
          </div>
          <div>
            <small>TRANSACTION ID</small>
            <p>{record.transactionId}</p>
          </div>
        </div>

        <p style={{ marginTop: 12 }}>
          Order Id: <strong>{record.orderId || '—'}</strong> · Paid Amount:{' '}
          <strong>{record.paidAmount || '0.000'}</strong> · Date: {record.date}
        </p>

        <label>
          Reconciliation note
          <textarea
            value={comment}
            onChange={(e) => onCommentChange(e.target.value)}
            placeholder="Add a note for this payment update"
          />
        </label>

        {record.note && <p>Last action: {record.note}</p>}

        <div className="actions">
          {record.status !== 'Y' && (
            <Button primary onClick={() => onStatusUpdate('Y')}>
              Mark paid (Y)
            </Button>
          )}
          {record.status !== 'Failed' && (
            <Button onClick={() => onStatusUpdate('Failed')}>Mark failed</Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

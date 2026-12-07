import { useEffect } from 'react';
import type { ApplicationRecord, UserDetailsData } from '../../types/crm';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { PrintableApplicationSheet } from './PrintableApplicationSheet';

interface PdfPreviewModalProps {
  open: boolean;
  record: ApplicationRecord;
  details: UserDetailsData;
  onClose: () => void;
  onPrint: () => void;
}

/** Modal preview of the SP Jain printable PDF dossier; renders the off-screen sheet when closed. */
export function PdfPreviewModal({
  open,
  record,
  details,
  onClose,
  onPrint,
}: PdfPreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) {
    return <PrintableApplicationSheet record={record} details={details} />;
  }

  return (
    <div className="overlay pdf-preview-overlay" onClick={onClose}>
      <section
        className="modal pdf-preview-modal"
        role="dialog"
        aria-modal="true"
        aria-label="SP Jain PDF Export Preview"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pdf-preview-toolbar">
          <div className="pdf-preview-title">
            <h2>SP Jain PDF Export Preview</h2>
            <p>
              {record.name} · {record.programCode} ({record.userId})
            </p>
          </div>
          <div className="pdf-preview-actions">
            <Button onClick={onClose}>Close</Button>
            <Button primary onClick={onPrint}>
              <Icon name="printer" size={14} /> Download / Print PDF
            </Button>
          </div>
        </div>
        <div className="pdf-preview-stage">
          <PrintableApplicationSheet record={record} details={details} />
        </div>
      </section>
    </div>
  );
}

import type { AppModalState } from '../../types/crm';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface AppModalsProps {
  modal: AppModalState;
  onClose: () => void;
}

export function AppModals({ modal, onClose }: AppModalsProps) {
  if (!modal) return null;

  return (
    <Modal title="My account" onClose={onClose}>
      <div className="modal-body">
        <h2>Priya Menon</h2>
        <p>Fictional admissions administrator profile.</p>
        <p>Real authentication and permission enforcement are not connected.</p>
      </div>
      <div className="modal-actions">
        <Button onClick={onClose}>Close</Button>
      </div>
    </Modal>
  );
}

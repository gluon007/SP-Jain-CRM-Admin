import { useEffect, type ReactNode } from 'react';

interface ModalProps {
  title?: string;
  ariaLabel?: string;
  onClose: () => void;
  headerAction?: ReactNode;
  children: ReactNode;
}

export function Modal({ title, ariaLabel, onClose, headerAction, children }: ModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel ?? title}
        onClick={(event) => event.stopPropagation()}
      >
        {(title || headerAction) && (
          <div className="panel-heading">
            {title ? <h2>{title}</h2> : <span />}
            {headerAction ?? (
              <button type="button" className="close" aria-label="Close dialog" onClick={onClose}>
                ×
              </button>
            )}
          </div>
        )}
        {children}
      </section>
    </div>
  );
}

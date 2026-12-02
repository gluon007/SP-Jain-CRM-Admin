import { useEffect, type ReactNode } from 'react';
import type { IconName } from '../../types/crm';
import { Badge } from './Badge';
import { Icon } from './Icon';

interface DrawerProps {
  title: string;
  icon?: IconName;
  iconTone?: 'blue' | 'amber';
  badge?: string;
  onClose: () => void;
  children: ReactNode;
}

/** Right-side overlay slide-over drawer with Escape and backdrop dismissal. */
export function Drawer({
  title,
  icon,
  iconTone = 'blue',
  badge,
  onClose,
  children,
}: DrawerProps) {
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
    <div
      className="drawer-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-label={title}>
        <div className="panel-heading">
          <div className="filter-card-title">
            {icon && (
              <span className={`panel-heading-icon ${iconTone}`}>
                <Icon name={icon} size={16} />
              </span>
            )}
            <h2>{title}</h2>
            {badge && <Badge value="Pending">{badge}</Badge>}
          </div>
          <button
            type="button"
            className="close"
            aria-label={`Close ${title}`}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {children}
      </aside>
    </div>
  );
}

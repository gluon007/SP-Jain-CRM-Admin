import { useEffect } from 'react';
import { NAV_GROUPS, PAGE_ICONS } from '../../data/navigation';
import type { PageId } from '../../types/crm';
import { Icon } from '../ui/Icon';

interface MobileNavDrawerProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onClose: () => void;
}

/** Left slide-over navigation drawer for mobile viewports. */
export function MobileNavDrawer({
  currentPage,
  onNavigate,
  onClose,
}: MobileNavDrawerProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const isItemActive = (item: PageId) => {
    if (item === currentPage) return true;
    return item === 'Registration Details' && currentPage === 'Application Details';
  };

  return (
    <div
      className="mobile-nav-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        className="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="panel-heading">
          <div className="filter-card-title">
            <span className="product product-highlight">
              <i aria-hidden="true" />
              Admissions CRM
            </span>
          </div>
          <button
            type="button"
            className="close"
            aria-label="Close navigation menu"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="mobile-nav-meta">
          <span className="environment environment-highlight">
            <i aria-hidden="true" />
            Admissions workspace
          </span>
          <span className="academic">
            Academic year <b>2025–26</b>
          </span>
        </div>

        <div className="side-nav-scroll">
          {NAV_GROUPS.map((group) => (
            <div className="side-nav-group" key={group.id}>
              <div className="side-nav-heading">
                <Icon name={group.icon} size={14} />
                <span>{group.id}</span>
              </div>
              <div className="side-nav-items">
                {group.items.map((item) => {
                  const active = isItemActive(item);
                  return (
                    <button
                      type="button"
                      key={item}
                      aria-current={active ? 'page' : undefined}
                      className={active ? 'side-nav-item active' : 'side-nav-item'}
                      onClick={() => {
                        onNavigate(item);
                        onClose();
                      }}
                    >
                      <Icon name={PAGE_ICONS[item]} size={15} />
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

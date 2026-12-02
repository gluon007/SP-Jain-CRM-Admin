import { NAV_GROUPS, PAGE_ICONS } from '../../data/navigation';
import type { PageId } from '../../types/crm';
import { Icon } from '../ui/Icon';

interface SidebarNavProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

export function SidebarNav({ currentPage, onNavigate }: SidebarNavProps) {
  const isItemActive = (item: PageId) => {
    if (item === currentPage) return true;
    return item === 'Registration Details' && currentPage === 'Application Details';
  };

  return (
    <aside className="side-nav" aria-label="Sidebar navigation">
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
                    onClick={() => onNavigate(item)}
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

      <div className="side-nav-footer">
        <span className="academic">
          Academic year <b>2025–26</b>
        </span>
      </div>
    </aside>
  );
}

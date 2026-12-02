import { useEffect, useRef, useState } from 'react';
import { isGroupActive, NAV_GROUPS, PAGE_ICONS } from '../../data/navigation';
import type { NavGroupId, PageId } from '../../types/crm';
import { Icon } from '../ui/Icon';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<NavGroupId | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelectPage = (page: PageId) => {
    setOpenMenu(null);
    onNavigate(page);
  };

  return (
    <nav ref={navRef}>
      <div className="nav-inner">
        {NAV_GROUPS.map((group) => {
          const active = isGroupActive(group, currentPage);
          const isDropdownOpen = openMenu === group.id;
          const isDirectLink = group.id === 'Home';

          return (
            <div className="nav-item" key={group.id}>
              <button
                type="button"
                className={active ? 'active' : ''}
                aria-expanded={isDirectLink ? undefined : isDropdownOpen}
                aria-haspopup={isDirectLink ? undefined : 'menu'}
                onClick={() =>
                  isDirectLink
                    ? handleSelectPage('Dashboard')
                    : setOpenMenu((prev) => (prev === group.id ? null : group.id))
                }
              >
                <Icon name={group.icon} />
                {group.id}
                {!isDirectLink && <Icon name="down" />}
              </button>

              {isDropdownOpen && (
                <div className="dropdown" role="menu">
                  {group.items.map((item) => {
                    const itemActive =
                      item === currentPage ||
                      (item === 'Registration Details' && currentPage === 'Application Details');
                    return (
                      <button
                        type="button"
                        role="menuitem"
                        key={item}
                        className={itemActive ? 'active' : undefined}
                        onClick={() => handleSelectPage(item)}
                      >
                        <Icon name={PAGE_ICONS[item]} size={15} />
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <span className="academic">
          Academic year <b>2025–26</b>
        </span>
      </div>
    </nav>
  );
}

import type { NavLayout, UiVersion } from '../../types/crm';
import { Icon } from '../ui/Icon';
import { InstitutionLogo } from '../ui/InstitutionLogo';

interface HeaderProps {
  navLayout: NavLayout;
  uiVersion: UiVersion;
  mobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
  onToggleNavLayout: () => void;
  onChangeUiVersion: (version: UiVersion) => void;
  onNotify: (message: string) => void;
  onOpenAccount: () => void;
  showNotificationIndicator?: boolean;
}

export function Header({
  navLayout,
  uiVersion,
  mobileMenuOpen = false,
  onToggleMobileMenu,
  onToggleNavLayout,
  onChangeUiVersion,
  onNotify,
  onOpenAccount,
  showNotificationIndicator = true,
}: HeaderProps) {
  const nextLabel = navLayout === 'top' ? 'Side nav' : 'Top nav';

  return (
    <header>
      <div className="brand">
        {onToggleMobileMenu && (
          <button
            type="button"
            className="mobile-menu-btn icon-button"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={onToggleMobileMenu}
          >
            <Icon name="menu" size={20} />
          </button>
        )}
        <InstitutionLogo variant="header" />
        <div className="brand-divider" />
        <span className="product product-highlight">
          <i aria-hidden="true" />
          Admissions CRM
        </span>
      </div>

      <div className="header-right">
        <span className="environment environment-highlight">
          <i aria-hidden="true" />
          Admissions workspace
        </span>

        <div className="theme-select-wrap">
          <select
            aria-label="Theme"
            className="theme-select"
            value={uiVersion}
            onChange={(e) => onChangeUiVersion(e.target.value as UiVersion)}
          >
            <option value="v1">Theme v1</option>
            <option value="v2">Theme v2</option>
            <option value="v3">Theme v3</option>
          </select>
        </div>

        <button
          type="button"
          className="layout-toggle-btn"
          aria-label={`Switch to ${nextLabel.toLowerCase()}`}
          onClick={onToggleNavLayout}
        >
          <Icon name={navLayout === 'top' ? 'sidebar' : 'topnav'} size={15} />
          <span>{nextLabel}</span>
        </button>
        {showNotificationIndicator && (
          <button
            type="button"
            className="icon-button"
            aria-label="Notifications"
            onClick={() => onNotify('You’re all caught up. No new notifications.')}
          >
            <Icon name="bell" size={16} />
          </button>
        )}
        <div className="header-divider" />
        <button type="button" className="profile" onClick={onOpenAccount}>
          <span className="avatar">PM</span>
          <span>
            <strong>Priya Menon</strong>
            <small>Admissions Administrator</small>
          </span>
          <Icon name="down" size={15} />
        </button>
      </div>
    </header>
  );
}

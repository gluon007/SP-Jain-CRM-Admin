import type { NavLayout, UiVersion } from '../../types/crm';
import { Icon } from '../ui/Icon';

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
        <div
          className="institution-logo institution-logo-header"
          role="img"
          aria-label="SP Jain School of Global Management"
        >
          <div className="institution-logo-symbol">
            <img src="/assets/2ad8e.png" alt="" />
          </div>
          <div className="institution-logo-wordmark">
            <img src="/assets/2e4fc.svg" alt="" width="121" height="61" />
          </div>
        </div>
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

        <div className="version-toggle" role="group" aria-label="UI version">
          <button
            type="button"
            aria-pressed={uiVersion === 'previous'}
            className={
              uiVersion === 'previous' ? 'version-toggle-btn active' : 'version-toggle-btn'
            }
            onClick={() => onChangeUiVersion('previous')}
          >
            Previous
          </button>
          <button
            type="button"
            aria-pressed={uiVersion === 'new'}
            className={uiVersion === 'new' ? 'version-toggle-btn active' : 'version-toggle-btn'}
            onClick={() => onChangeUiVersion('new')}
          >
            New
          </button>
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

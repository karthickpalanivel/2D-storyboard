import { useEffect, useState } from 'react';
import {
  Clapperboard,
  FolderKanban,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type { User } from '../types';

export type AppScreen = 'onboarding' | 'workspace' | 'studio';
export type AppTheme = 'light' | 'dark';

interface Props {
  user: User;
  activeScreen: AppScreen;
  hasActiveProject: boolean;
  theme: AppTheme;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenSearch?: () => void;
  onLogout?: () => void;
}

export function Topbar({
  user,
  activeScreen,
  hasActiveProject,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenSearch,
  onLogout,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [activeScreen]);

  const handleNav = (screen: AppScreen) => {
    if (screen === 'workspace' && !hasActiveProject) return;
    setMenuOpen(false);
    onNavigate(screen);
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar__left">
          <button
            type="button"
            className="brand"
            onClick={() => handleNav(hasActiveProject ? 'workspace' : 'onboarding')}
            title="Filmlet Studio"
          >
            <span className="brand__logo">
              <Clapperboard size={16} strokeWidth={2.2} />
            </span>
            <span className="brand__name">
              Filmlet <span className="brand__accent">Studio</span>
            </span>
          </button>

          <span className="nav-divider topbar__desktop-only" />

          <nav className="topbar__nav topbar__desktop-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`nav__item ${activeScreen === 'onboarding' ? 'nav__item--active' : ''}`}
              onClick={() => handleNav('onboarding')}
            >
              <FolderKanban size={14} /> Projects
            </button>
            <button
              type="button"
              className={`nav__item ${activeScreen === 'workspace' ? 'nav__item--active' : ''}`}
              onClick={() => handleNav('workspace')}
              disabled={!hasActiveProject}
              style={{ opacity: hasActiveProject ? 1 : 0.45, cursor: hasActiveProject ? 'pointer' : 'not-allowed' }}
            >
              <LayoutGrid size={14} /> Canvas
            </button>
            <button
              type="button"
              className={`nav__item ${activeScreen === 'studio' ? 'nav__item--active' : ''}`}
              onClick={() => handleNav('studio')}
            >
              <Layers size={14} /> Studio
            </button>
          </nav>
        </div>

        <div className="topbar__right">
          {onOpenSearch && (
            <>
              <button
                type="button"
                className="search-trigger topbar__search-wide"
                onClick={onOpenSearch}
                title="Open quick command palette"
              >
                <span className="search-trigger__left">
                  <Search size={13} />
                  Search shots &amp; SVGs…
                </span>
                <span className="kbd">Ctrl K</span>
              </button>
              <button
                type="button"
                className="btn-icon topbar__search-compact"
                onClick={onOpenSearch}
                title="Search shots & SVGs"
                aria-label="Search shots and SVGs"
              >
                <Search size={15} />
              </button>
            </>
          )}

          <button
            type="button"
            className="btn-icon"
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light paper mode'}
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>

          <span className="user-pill topbar__desktop-only" title={`${user.displayName} (${user.role})`}>
            <span className="user-pill__dot" style={{ background: user.cursorColor }} />
            @{user.username}
          </span>

          {onLogout && (
            <button
              type="button"
              className="btn-ghost topbar__desktop-only"
              onClick={onLogout}
              title="Sign out"
            >
              <LogOut size={13} /> Sign out
            </button>
          )}

          <button
            type="button"
            className={`btn-icon topbar__mobile-menu-btn ${menuOpen ? 'btn-icon--active' : ''}`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </header>

      {/* Mobile / Portable Navigation Sheet */}
      {menuOpen && (
        <div className="nav-drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <div className="nav-drawer sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Navigation menu">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--line)' }}>
              <span className="user-pill">
                <span className="user-pill__dot" style={{ background: user.cursorColor }} />
                @{user.username}
              </span>
              <span className="pill pill--violet">{user.role}</span>
            </div>

            <div className="nav-drawer__grid">
              <button
                type="button"
                className={`nav__item nav-drawer__item ${activeScreen === 'onboarding' ? 'nav__item--active' : ''}`}
                onClick={() => handleNav('onboarding')}
              >
                <FolderKanban size={15} /> Projects
              </button>
              <button
                type="button"
                className={`nav__item nav-drawer__item ${activeScreen === 'workspace' ? 'nav__item--active' : ''}`}
                onClick={() => handleNav('workspace')}
                disabled={!hasActiveProject}
                style={{ opacity: hasActiveProject ? 1 : 0.45 }}
              >
                <LayoutGrid size={15} /> Canvas
              </button>
              <button
                type="button"
                className={`nav__item nav-drawer__item ${activeScreen === 'studio' ? 'nav__item--active' : ''}`}
                onClick={() => handleNav('studio')}
              >
                <Layers size={15} /> Studio
              </button>
            </div>

            {onLogout && (
              <button
                type="button"
                className="btn-ghost btn-ghost--danger"
                style={{ width: '100%', padding: '10px 12px' }}
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={14} /> Sign out
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

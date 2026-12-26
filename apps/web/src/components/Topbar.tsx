import { Clapperboard, FolderKanban, Layers, LayoutGrid, LogOut, Moon, Search, Sun } from 'lucide-react';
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
  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="brand"
          onClick={() => onNavigate(hasActiveProject ? 'workspace' : 'onboarding')}
          title="Filmlet Studio"
        >
          <span className="brand__logo">
            <Clapperboard size={16} strokeWidth={2.2} />
          </span>
          <span className="brand__name">
            Filmlet <span className="brand__accent">Studio</span>
          </span>
        </button>

        <span className="nav-divider" />

        <nav className="topbar__nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav__item ${activeScreen === 'onboarding' ? 'nav__item--active' : ''}`}
            onClick={() => onNavigate('onboarding')}
          >
            <FolderKanban size={14} /> Projects
          </button>
          <button
            type="button"
            className={`nav__item ${activeScreen === 'workspace' ? 'nav__item--active' : ''}`}
            onClick={() => hasActiveProject && onNavigate('workspace')}
            disabled={!hasActiveProject}
            style={{ opacity: hasActiveProject ? 1 : 0.45, cursor: hasActiveProject ? 'pointer' : 'not-allowed' }}
          >
            <LayoutGrid size={14} /> Canvas
          </button>
          <button
            type="button"
            className={`nav__item ${activeScreen === 'studio' ? 'nav__item--active' : ''}`}
            onClick={() => onNavigate('studio')}
          >
            <Layers size={14} /> Studio
          </button>
        </nav>
      </div>

      <div className="topbar__right">
        {onOpenSearch && (
          <button
            type="button"
            className="search-trigger"
            onClick={onOpenSearch}
            title="Open quick command palette"
          >
            <span className="search-trigger__left">
              <Search size={13} />
              Search shots &amp; SVGs…
            </span>
            <span className="kbd">Ctrl K</span>
          </button>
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

        <span className="user-pill" title={`${user.displayName} (${user.role})`}>
          <span className="user-pill__dot" style={{ background: user.cursorColor }} />
          @{user.username}
        </span>

        {onLogout && (
          <button
            type="button"
            className="btn-ghost"
            onClick={onLogout}
            title="Sign out"
          >
            <LogOut size={13} /> Sign out
          </button>
        )}
      </div>
    </header>
  );
}

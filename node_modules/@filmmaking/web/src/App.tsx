import { useEffect, useState } from 'react';
import { Clapperboard } from 'lucide-react';
import { api } from './api';
import type { AppScreen, AppTheme } from './components/Topbar';
import { ComponentStudioScreen } from './screens/ComponentStudioScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { StoryboardWorkspace } from './screens/StoryboardWorkspace';
import type { Project, SvgComponent, User } from './types';

function loadInitialTheme(): AppTheme {
  try {
    const saved = window.localStorage.getItem('filmlet-theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [screen, setScreen] = useState<AppScreen>('onboarding');
  const [components, setComponents] = useState<SvgComponent[]>([]);
  const [theme, setTheme] = useState<AppTheme>(loadInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('filmlet-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => setUser(null))
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    api
      .listComponents()
      .then((res) => setComponents(res.components))
      .catch(() => {});
  }, [user]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const handleNavigate = (next: AppScreen) => {
    if (next === 'workspace' && !activeProject) return;
    setScreen(next);
  };

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setUser(null);
    setActiveProject(null);
    setComponents([]);
    setScreen('onboarding');
  };

  if (checkingAuth) {
    return (
      <div className="app-window iso-grid auth-page">
        <div className="sheet" style={{ padding: '22px 28px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="brand__logo">
            <Clapperboard size={16} />
          </span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14 }}>Connecting to local studio host…</div>
            <div style={{ color: 'var(--muted)', fontSize: 11.5 }}>Warming up SQLite &amp; collaboration engine</div>
          </div>
        </div>
      </div>
    );
  }

  if (!user || screen === 'onboarding' || (screen === 'workspace' && !activeProject)) {
    return (
      <div className="app-window">
        <OnboardingScreen
          user={user}
          hasActiveProject={Boolean(activeProject)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={handleNavigate}
          onAuthenticated={(u) => setUser(u)}
          onOpenProject={(proj) => {
            setActiveProject(proj);
            setScreen('workspace');
          }}
          onLogout={handleLogout}
        />
      </div>
    );
  }

  if (screen === 'studio') {
    return (
      <div className="app-window">
        <ComponentStudioScreen
          user={user}
          components={components}
          hasActiveProject={Boolean(activeProject)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={handleNavigate}
          onBack={() => setScreen(activeProject ? 'workspace' : 'onboarding')}
          onComponentCreated={(comp) => setComponents((prev) => [comp, ...prev])}
          onComponentDeleted={(id) => setComponents((prev) => prev.filter((c) => c.id !== id))}
          onLogout={handleLogout}
        />
      </div>
    );
  }

  return (
    <div className="app-window">
      <StoryboardWorkspace
        user={user}
        project={activeProject!}
        components={components}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={handleNavigate}
        onBackToProjects={() => setScreen('onboarding')}
        onOpenComponentStudio={() => setScreen('studio')}
        onComponentCreated={(comp) =>
          setComponents((prev) => (prev.some((c) => c.id === comp.id) ? prev : [comp, ...prev]))
        }
        onComponentDeleted={(id) => setComponents((prev) => prev.filter((c) => c.id !== id))}
        onLogout={handleLogout}
      />
    </div>
  );
}

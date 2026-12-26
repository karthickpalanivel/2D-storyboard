import { useEffect, useState } from 'react';
import { api } from './api';
import { ComponentStudioScreen } from './screens/ComponentStudioScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { StoryboardWorkspace } from './screens/StoryboardWorkspace';
import type { Project, SvgComponent, User } from './types';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [screen, setScreen] = useState<'onboarding' | 'workspace' | 'studio'>('onboarding');
  const [components, setComponents] = useState<SvgComponent[]>([]);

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

  if (checkingAuth) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
        Connecting to local studio host...
      </div>
    );
  }

  if (!user || screen === 'onboarding' || !activeProject) {
    return (
      <OnboardingScreen
        user={user}
        onAuthenticated={(u) => setUser(u)}
        onOpenProject={(proj) => {
          setActiveProject(proj);
          setScreen('workspace');
        }}
        onLogout={async () => {
          await api.logout();
          setUser(null);
          setActiveProject(null);
          setScreen('onboarding');
        }}
      />
    );
  }

  if (screen === 'studio') {
    return (
      <ComponentStudioScreen
        components={components}
        onBack={() => setScreen('workspace')}
        onComponentCreated={(comp) => setComponents((prev) => [comp, ...prev])}
        onComponentDeleted={(id) => setComponents((prev) => prev.filter((c) => c.id !== id))}
      />
    );
  }

  return (
    <StoryboardWorkspace
      user={user}
      project={activeProject}
      components={components}
      onBackToProjects={() => setScreen('onboarding')}
      onOpenComponentStudio={() => setScreen('studio')}
    />
  );
}

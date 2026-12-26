import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clapperboard,
  Film,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { api } from '../api';
import { Topbar, type AppScreen, type AppTheme } from '../components/Topbar';
import type { Project, User } from '../types';
import { computeAspectDots } from '../utils/storyboard';

interface Props {
  user: User | null;
  hasActiveProject: boolean;
  theme: AppTheme;
  onToggleTheme: () => void;
  onNavigate: (screen: AppScreen) => void;
  onAuthenticated: (user: User) => void;
  onOpenProject: (project: Project) => void;
  onLogout: () => void;
}

const CURSOR_COLORS = ['#e5534b', '#2f86ce', '#3fa456', '#e8a33a', '#7c63d0', '#d9577a'];

const PROJECT_TILE_COLORS = [
  'var(--orange)',
  'var(--green)',
  'var(--violet)',
  'var(--blue-tile)',
];

export function OnboardingScreen({
  user,
  hasActiveProject,
  theme,
  onToggleTheme,
  onNavigate,
  onAuthenticated,
  onOpenProject,
  onLogout,
}: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [cursorColor, setCursorColor] = useState(CURSOR_COLORS[1]);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [aspectRatio, setAspectRatio] = useState<Project['aspect_ratio']>('16:9');
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projectError, setProjectError] = useState<string | null>(null);
  const [creatingProject, setCreatingProject] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoadingProjects(true);
    api
      .listProjects()
      .then((res) => setProjects(res.projects))
      .catch((err) => setProjectError(err instanceof Error ? err.message : 'Failed to load projects'))
      .finally(() => setLoadingProjects(false));
  }, [user]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmittingAuth(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(username.trim(), password)
          : await api.register(username.trim(), (displayName || username).trim(), password, cursorColor);
      onAuthenticated(res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    setProjectError(null);
    setCreatingProject(true);
    try {
      const res = await api.createProject(newProjectName.trim(), newProjectDesc.trim(), aspectRatio);
      setProjects((prev) => [res.project, ...prev]);
      setNewProjectName('');
      setNewProjectDesc('');
      onOpenProject(res.project);
    } catch (err) {
      setProjectError(err instanceof Error ? err.message : 'Could not create project');
    } finally {
      setCreatingProject(false);
    }
  };

  if (!user) {
    return (
      <div className="auth-page iso-grid">
        <div style={{ position: 'fixed', top: 16, right: 18, zIndex: 20 }}>
          <button
            type="button"
            className="btn-icon"
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light paper mode'}
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        </div>

        <div className="sheet auth-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 10 }}>
            <span className="brand__logo" style={{ width: 36, height: 36 }}>
              <Clapperboard size={19} strokeWidth={2.2} />
            </span>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em' }}>
                Filmlet <span className="brand__accent">Studio</span>
              </h1>
              <div className="eyebrow">On-Premises Storyboard Workbench</div>
            </div>
          </div>

          <p style={{ margin: '0 0 18px', color: 'var(--muted)', fontSize: 12.2, lineHeight: 1.55 }}>
            Sketch shots, arrange scenes, and collaborate live over your local studio network. Zero cloud required.
          </p>

          <div className="segmented" style={{ marginBottom: 16 }}>
            <button
              type="button"
              className={`segmented__btn ${mode === 'login' ? 'segmented__btn--active' : ''}`}
              onClick={() => {
                setMode('login');
                setAuthError(null);
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`segmented__btn ${mode === 'register' ? 'segmented__btn--active' : ''}`}
              onClick={() => {
                setMode('register');
                setAuthError(null);
              }}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label className="field">
              <span className="field__label">Username</span>
              <input
                className="input"
                required
                autoComplete="username"
                placeholder="e.g. director"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </label>

            {mode === 'register' && (
              <label className="field">
                <span className="field__label">Display Name</span>
                <input
                  className="input"
                  placeholder="e.g. Karthick"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </label>
            )}

            <label className="field">
              <span className="field__label">Password</span>
              <input
                className="input"
                required
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="Minimum 4 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {mode === 'register' && (
              <div className="field">
                <span className="field__label">Multiplayer Cursor Color</span>
                <div style={{ display: 'flex', gap: 9, paddingTop: 2 }}>
                  {CURSOR_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`color-swatch ${cursorColor === c ? 'color-swatch--active' : ''}`}
                      onClick={() => setCursorColor(c)}
                      style={{ background: c }}
                      aria-label={`Select cursor color ${c}`}
                    />
                  ))}
                </div>
              </div>
            )}

            {authError && (
              <div className="callout callout--warn" role="alert">
                <div className="callout__icon">!</div>
                <div>
                  <div className="callout__title">Auth Error</div>
                  <div>{authError}</div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn-pop"
              disabled={submittingAuth}
              style={{ width: '100%', padding: '10px 14px', marginTop: 4 }}
            >
              {submittingAuth
                ? 'Connecting…'
                : mode === 'login'
                ? 'Enter Studio'
                : 'Create Local Account'}
              <ArrowRight size={15} />
            </button>
          </form>

          <div className="callout" style={{ marginTop: 18 }}>
            <div className="callout__icon">
              <ShieldCheck size={14} />
            </div>
            <div>
              <div className="callout__title">Local Network Only</div>
              <div>
                Sessions &amp; scenes persist inside your host SQLite database. The first account becomes Director.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-shell">
      <Topbar
        user={user}
        activeScreen="onboarding"
        hasActiveProject={hasActiveProject}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <main className="dashboard-body">
        <form className="sheet" onSubmit={handleCreateProject} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div className="eyebrow">Start a Board</div>
              <h2 style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>
                New Film Project
              </h2>
            </div>
            <span className="pill pill--green">
              <Plus size={12} /> Draft
            </span>
          </div>

          <label className="field">
            <span className="field__label">Project Title</span>
            <input
              className="input"
              required
              placeholder="e.g. Neon Chase"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field__label">Logline / Notes</span>
            <textarea
              className="textarea"
              rows={3}
              placeholder="Short pitch, tone, or scene notes…"
              value={newProjectDesc}
              onChange={(e) => setNewProjectDesc(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field__label">Frame Aspect Ratio</span>
            <select
              className="select"
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as Project['aspect_ratio'])}
            >
              <option value="16:9">16:9 (Widescreen)</option>
              <option value="2.39:1">2.39:1 (CinemaScope)</option>
              <option value="9:16">9:16 (Vertical)</option>
            </select>
          </label>

          {projectError && (
            <div className="callout callout--warn" role="alert">
              <div className="callout__icon">!</div>
              <div>{projectError}</div>
            </div>
          )}

          <button type="submit" className="btn-pop" disabled={creatingProject} style={{ width: '100%', padding: '10px 14px' }}>
            <Plus size={15} /> {creatingProject ? 'Creating…' : 'Create & Open Canvas'}
          </button>

          <div className="callout callout--violet" style={{ marginTop: 4 }}>
            <div className="callout__icon">
              <Film size={13} />
            </div>
            <div>
              <div className="callout__title">Auto-Scaffolded</div>
              <div>Every project starts ready with Act 1 → Sequence 1 → Scene 1.</div>
            </div>
          </div>
        </form>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div className="eyebrow">Blueprints · Local Studio Host</div>
              <h1 style={{ margin: '2px 0 0', fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em' }}>
                Your Film Projects
              </h1>
            </div>
            <span className="pill pill--violet">{projects.length} {projects.length === 1 ? 'project' : 'projects'}</span>
          </div>

          {loadingProjects ? (
            <div className="sheet" style={{ padding: 28, color: 'var(--muted)' }}>
              Loading studio projects…
            </div>
          ) : projects.length === 0 ? (
            <div
              className="sheet iso-grid"
              style={{
                padding: '44px 28px',
                textAlign: 'center',
                borderStyle: 'dashed',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span className="project-card__tile" style={{ background: 'var(--violet)' }}>
                <Film size={18} />
              </span>
              <div style={{ fontWeight: 800, fontSize: 15 }}>No storyboards yet</div>
              <div style={{ color: 'var(--muted)', fontSize: 12, maxWidth: 360 }}>
                Create your first film project using the form on the left to open the collaborative storyboard canvas.
              </div>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map((p, idx) => {
                const filledDots = computeAspectDots(p.aspect_ratio);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="card card--interactive project-card"
                    onClick={() => onOpenProject(p)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <span
                        className="project-card__tile"
                        style={{ background: PROJECT_TILE_COLORS[idx % PROJECT_TILE_COLORS.length] }}
                      >
                        <Film size={17} />
                      </span>
                      <span className="pill pill--orange">{p.aspect_ratio}</span>
                    </div>

                    <div style={{ width: '100%' }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)', marginBottom: 4 }}>
                        {p.name}
                      </div>
                      <div style={{ fontSize: 11.8, color: 'var(--muted)', minHeight: 34, lineHeight: 1.45 }}>
                        {p.description || 'No logline added yet.'}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        paddingTop: 8,
                        borderTop: '1px solid var(--line)',
                        fontSize: 11,
                        color: 'var(--muted)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Users size={12} /> {p.owner_name ?? user.displayName}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <span className="project-card__dots" aria-hidden="true">
                          {[0, 1, 2, 3, 4, 5].map((d) => (
                            <span
                              key={d}
                              className={`project-card__dot ${d < filledDots ? 'project-card__dot--on' : ''}`}
                            />
                          ))}
                        </span>
                        <ArrowRight size={13} color="var(--ink)" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

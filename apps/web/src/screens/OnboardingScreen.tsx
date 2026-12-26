import { useEffect, useState } from 'react';
import { Clapperboard, Film, LogOut, Plus, ShieldCheck, Users } from 'lucide-react';
import { api } from '../api';
import type { Project, User } from '../types';

interface Props {
  user: User | null;
  onAuthenticated: (user: User) => void;
  onOpenProject: (project: Project) => void;
  onLogout: () => void;
}

const CURSOR_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export function OnboardingScreen({ user, onAuthenticated, onOpenProject, onLogout }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [cursorColor, setCursorColor] = useState(CURSOR_COLORS[1]);
  const [authError, setAuthError] = useState<string | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [aspectRatio, setAspectRatio] = useState<Project['aspect_ratio']>('16:9');
  const [loadingProjects, setLoadingProjects] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoadingProjects(true);
    api
      .listProjects()
      .then((res) => setProjects(res.projects))
      .catch(() => {})
      .finally(() => setLoadingProjects(false));
  }, [user]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res =
        mode === 'login'
          ? await api.login(username, password)
          : await api.register(username, displayName || username, password, cursorColor);
      onAuthenticated(res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    const res = await api.createProject(newProjectName.trim(), newProjectDesc.trim(), aspectRatio);
    setProjects((prev) => [res.project, ...prev]);
    setNewProjectName('');
    setNewProjectDesc('');
    onOpenProject(res.project);
  };

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ width: '100%', maxWidth: 420, background: '#111827', border: '1px solid #1f2937', borderRadius: 14, padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Clapperboard size={26} color="#60a5fa" />
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Filmlet Studio</h1>
          </div>
          <p style={{ margin: '0 0 20px', color: '#94a3b8', fontSize: 13 }}>
            On-premises collaborative storyboarding. Restricted to your local studio network.
          </p>

          <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
            {(['login', 'register'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1px solid #334155',
                  background: mode === tab ? '#2563eb' : '#1e293b',
                  color: '#fff',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              required
              placeholder="Username (e.g. director)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
            />
            {mode === 'register' && (
              <input
                placeholder="Display Name (e.g. Karthick)"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                style={inputStyle}
              />
            )}
            <input
              required
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
            {mode === 'register' && (
              <div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>Multiplayer Cursor Color</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {CURSOR_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCursorColor(c)}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: c,
                        border: cursorColor === c ? '3px solid #fff' : '2px solid transparent',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
            {authError && <div style={{ color: '#f87171', fontSize: 13 }}>{authError}</div>}
            <button type="submit" style={primaryBtnStyle}>
              {mode === 'login' ? 'Enter Studio' : 'Create Local Account'}
            </button>
          </form>

          <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 12 }}>
            <ShieldCheck size={15} />
            <span>Authenticated via local SQLite host</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', padding: '32px 40px', maxWidth: 1120, margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Clapperboard size={28} color="#60a5fa" />
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>Studio Project Dashboard</h1>
            <div style={{ fontSize: 13, color: '#94a3b8' }}>
              Signed in as <strong style={{ color: user.cursorColor }}>{user.displayName}</strong> ({user.role})
            </div>
          </div>
        </div>
        <button onClick={onLogout} style={secondaryBtnStyle}>
          <LogOut size={15} /> Sign Out
        </button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 28, alignItems: 'start' }}>
        <form
          onSubmit={handleCreateProject}
          style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <h2 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={18} color="#60a5fa" /> New Film Project
          </h2>
          <input
            required
            placeholder="Project Title (e.g. Neon Chase)"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            style={inputStyle}
          />
          <textarea
            rows={3}
            placeholder="Logline or scene notes..."
            value={newProjectDesc}
            onChange={(e) => setNewProjectDesc(e.target.value)}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>Aspect Ratio</label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as Project['aspect_ratio'])}
              style={inputStyle}
            >
              <option value="16:9">16:9 (Widescreen)</option>
              <option value="2.39:1">2.39:1 (CinemaScope)</option>
              <option value="9:16">9:16 (Vertical)</option>
            </select>
          </div>
          <button type="submit" style={primaryBtnStyle}>
            Create & Open Canvas
          </button>
        </form>

        <div>
          <h2 style={{ margin: '0 0 16px', fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Film size={18} color="#60a5fa" /> Local Studio Projects
          </h2>
          {loadingProjects ? (
            <div style={{ color: '#94a3b8' }}>Loading projects...</div>
          ) : projects.length === 0 ? (
            <div style={{ background: '#111827', border: '1px dashed #334155', borderRadius: 12, padding: 32, textAlign: 'center', color: '#94a3b8' }}>
              No projects yet. Create your first film project on the left to start storyboarding.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {projects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onOpenProject(p)}
                  style={{
                    background: '#111827',
                    border: '1px solid #1f2937',
                    borderRadius: 12,
                    padding: 18,
                    cursor: 'pointer',
                    transition: 'border-color 0.15s',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ fontSize: 16 }}>{p.name}</strong>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: '#1e293b', color: '#93c5fd' }}>
                      {p.aspect_ratio}
                    </span>
                  </div>
                  <p style={{ margin: '0 0 14px', fontSize: 13, color: '#94a3b8', minHeight: 36 }}>
                    {p.description || 'No description'}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                    <Users size={13} /> Host: {p.owner_name ?? 'Local'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 8,
  border: '1px solid #334155',
  background: '#0f172a',
  color: '#f1f5f9',
  fontSize: 14,
};

const primaryBtnStyle: React.CSSProperties = {
  padding: '10px 14px',
  borderRadius: 8,
  border: 'none',
  background: '#2563eb',
  color: '#fff',
  fontWeight: 600,
  cursor: 'pointer',
};

const secondaryBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid #334155',
  background: '#1e293b',
  color: '#e2e8f0',
  cursor: 'pointer',
};

import type { Act, Project, Scene, Sequence, SvgComponent, User } from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  me: () => request<{ user: User | null }>('/api/auth/me'),
  login: (username: string, password: string) =>
    request<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  register: (username: string, displayName: string, password: string, cursorColor: string) =>
    request<{ user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, displayName, password, cursorColor }),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST', body: '{}' }),

  listProjects: () => request<{ projects: Project[] }>('/api/projects'),
  createProject: (name: string, description: string, aspectRatio: Project['aspect_ratio']) =>
    request<{ project: Project; defaultSceneId: string }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name, description, aspectRatio }),
    }),
  getHierarchy: (projectId: string) =>
    request<{ project: Project; acts: Act[]; sequences: Sequence[]; scenes: Scene[] }>(
      `/api/projects/${projectId}/hierarchy`
    ),
  createGroup: (projectId: string, type: 'act' | 'sequence' | 'scene', title: string, parentId?: string) =>
    request<{ id: string }>(`/api/projects/${projectId}/groups`, {
      method: 'POST',
      body: JSON.stringify({ type, title, parentId }),
    }),

  listComponents: () => request<{ components: SvgComponent[] }>('/api/components'),
  createComponent: (
    name: string,
    category: SvgComponent['category'],
    svgContent: string,
    viewBox?: string
  ) =>
    request<{ component: SvgComponent }>('/api/components', {
      method: 'POST',
      body: JSON.stringify({ name, category, svgContent, viewBox }),
    }),
  deleteComponent: (id: string) =>
    request<{ ok: boolean }>(`/api/components/${id}`, { method: 'DELETE' }),
};

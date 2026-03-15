import type { Task, Template } from '@/types';

async function req<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

// Tasks
export const getTasks   = ()                    => req<Task[]>('/api/tasks');
export const getTask    = (id: number)           => req<Task>(`/api/tasks/${id}`);
export const createTask = (body: object)         => req<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(body) });
export const updateTask = (id: number, body: object) => req<Task>(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteTask = (id: number)           => req<{ ok: true }>(`/api/tasks/${id}`, { method: 'DELETE' });
export const toggleTask = (id: number)           => req<Task>(`/api/tasks/${id}/complete`, { method: 'PATCH' });

// Stages
export const completeStage = (stageId: number)  => req<Task>(`/api/stages/${stageId}/complete`, { method: 'POST' });

// Templates
export const getTemplates   = ()                  => req<Template[]>('/api/templates');
export const createTemplate = (body: object)      => req<Template>('/api/templates', { method: 'POST', body: JSON.stringify(body) });
export const deleteTemplate = (id: number)        => req<{ ok: true }>(`/api/templates/${id}`, { method: 'DELETE' });
export const useTemplate    = (id: number)        => req<Task>(`/api/templates/${id}/use`, { method: 'POST' });

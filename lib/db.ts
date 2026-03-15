import { createClient, type Client } from '@libsql/client';
import type { Task, Stage, Template, TemplateStage } from '@/types';

let _client: Client | null = null;

export function getClient(): Client {
  if (_client) return _client;
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url) throw new Error('TURSO_DATABASE_URL is not set');

  _client = createClient({ url, authToken });
  return _client;
}

export async function initSchema(): Promise<void> {
  const db = getClient();
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'normal',
      category TEXT DEFAULT '',
      is_recurring INTEGER DEFAULT 0,
      recur_rule TEXT DEFAULT 'none',
      note TEXT DEFAULT '',
      due_date TEXT,
      is_done INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    );
    CREATE TABLE IF NOT EXISTS stages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      is_done INTEGER DEFAULT 0,
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'normal',
      category TEXT DEFAULT '',
      recur_rule TEXT DEFAULT 'none',
      note TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS template_stages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      template_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE
    );
  `);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToTask(r: Record<string, any>, stages?: Stage[]): Task {
  return {
    id:          Number(r.id),
    title:       String(r.title),
    type:        r.type as Task['type'],
    category:    String(r.category ?? ''),
    isRecurring: r.is_recurring === 1 || r.is_recurring === true,
    recurRule:   String(r.recur_rule ?? 'none'),
    note:        String(r.note ?? ''),
    dueDate:     r.due_date ? String(r.due_date) : null,
    isDone:      r.is_done === 1 || r.is_done === true,
    createdAt:   String(r.created_at ?? ''),
    stages,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToStage(r: Record<string, any>): Stage {
  return {
    id:         Number(r.id),
    taskId:     Number(r.task_id),
    name:       String(r.name),
    orderIndex: Number(r.order_index),
    isDone:     r.is_done === 1 || r.is_done === true,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToTemplate(r: Record<string, any>, stages?: TemplateStage[]): Template {
  return {
    id:        Number(r.id),
    name:      String(r.name),
    type:      r.type as Template['type'],
    category:  String(r.category ?? ''),
    recurRule: String(r.recur_rule ?? 'none'),
    note:      String(r.note ?? ''),
    stages,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToTemplateStage(r: Record<string, any>): TemplateStage {
  return {
    id:         Number(r.id),
    templateId: Number(r.template_id),
    name:       String(r.name),
    orderIndex: Number(r.order_index),
  };
}

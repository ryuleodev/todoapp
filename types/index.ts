export type TaskType = 'normal' | 'stage';

export interface Stage {
  id: number;
  taskId: number;
  name: string;
  orderIndex: number;
  isDone: boolean;
}

export interface Task {
  id: number;
  title: string;
  type: TaskType;
  category: string;
  isRecurring: boolean;
  recurRule: string;
  note: string;
  dueDate: string | null;
  isDone: boolean;
  createdAt: string;
  stages?: Stage[];
}

export interface TemplateStage {
  id: number;
  templateId: number;
  name: string;
  orderIndex: number;
}

export interface Template {
  id: number;
  name: string;
  type: TaskType;
  category: string;
  recurRule: string;
  note: string;
  stages?: TemplateStage[];
}

export const CATEGORIES = ['仕事', '勉強', '個人', '家事', '健康', 'その他'] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_STYLE: Record<string, { bg: string; color: string }> = {
  仕事:   { bg: '#EEEDFE', color: '#3C3489' },
  勉強:   { bg: '#FAEEDA', color: '#633806' },
  個人:   { bg: '#E1F5EE', color: '#085041' },
  家事:   { bg: '#E6F1FB', color: '#0C447C' },
  健康:   { bg: '#EAF3DE', color: '#27500A' },
  その他: { bg: '#F0F0F0', color: '#555555' },
};

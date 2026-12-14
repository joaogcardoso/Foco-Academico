export type TaskCategory = 'Prova' | 'Trabalho' | 'Lista' | 'Leitura';
export type TaskPriority = 'Alta' | 'Média' | 'Baixa';

export interface User {
  id: string;
  name: string;
  course: string;
  email: string;
  password: string;
}

export interface SessionData {
  token: string;
  user: Omit<User, 'password'>;
  loggedAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  estimatedMinutes: number;
  completed: boolean;
  notes: string;
  attachmentUri?: string;
  createdAt: string;
}

export interface StudyTaskInput {
  title: string;
  subject: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string;
  estimatedMinutes: number;
  notes: string;
  attachmentUri?: string;
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { SessionData, StudyTask, User } from '../types/models';
import { getOffsetDateString } from '../utils/dateUtils';

const DEMO_USER_ID = 'student-1';

const STORAGE_KEYS = {
  USERS: '@foco_academico:users:v1',
  SESSION: '@foco_academico:session:v1',
  TASKS_PREFIX: '@foco_academico:tasks:v1',
};

const SECURE_SESSION_KEY = 'foco_academico_session_v1';

const DEFAULT_USERS: User[] = [
  {
    id: DEMO_USER_ID,
    name: 'João Gabriel Cardoso',
    course: 'Engenharia da Computação',
    email: 'estudante@focoacademico.app',
    password: 'Estudo@2026',
  },
];

const nowIso = new Date().toISOString();

const DEMO_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: 'Apresentação do App Mobile Expo',
    subject: 'Desenvolvimento Mobile',
    category: 'Trabalho',
    priority: 'Alta',
    dueDate: getOffsetDateString(1),
    estimatedMinutes: 90,
    completed: false,
    notes: 'Revisar roteiro de 5 min, testar fluxo de login, CRUD e recurso nativo no celular.',
    createdAt: nowIso,
  },
  {
    id: 'task-2',
    title: 'Lista de Transformações Lineares e Autovalores',
    subject: 'Álgebra Linear',
    category: 'Lista',
    priority: 'Alta',
    dueDate: getOffsetDateString(3),
    estimatedMinutes: 120,
    completed: false,
    notes: 'Resolver exercícios 1 a 10 utilizando escalonamento.',
    createdAt: nowIso,
  },
  {
    id: 'task-3',
    title: 'Revisão de Rotação e Momento Angular',
    subject: 'Física I',
    category: 'Prova',
    priority: 'Média',
    dueDate: getOffsetDateString(5),
    estimatedMinutes: 150,
    completed: false,
    notes: 'Capítulos 10 e 11 do Halliday — focar em conservação do momento angular.',
    createdAt: nowIso,
  },
  {
    id: 'task-4',
    title: 'Triggers e Stored Procedures em PL/pgSQL',
    subject: 'Banco de Dados II',
    category: 'Trabalho',
    priority: 'Média',
    dueDate: getOffsetDateString(-1),
    estimatedMinutes: 60,
    completed: true,
    notes: 'Script validado e enviado no repositório GitHub da turma.',
    createdAt: nowIso,
  },
];

function getTasksKeyForUser(userId: string): string {
  return `${STORAGE_KEYS.TASKS_PREFIX}:${userId}`;
}

async function writeSecureToken(value: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    if (value) {
      await AsyncStorage.setItem(SECURE_SESSION_KEY, value);
    } else {
      await AsyncStorage.removeItem(SECURE_SESSION_KEY);
    }
    return;
  }

  if (value) {
    await SecureStore.setItemAsync(SECURE_SESSION_KEY, value);
  } else {
    await SecureStore.deleteItemAsync(SECURE_SESSION_KEY);
  }
}

async function readSecureToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(SECURE_SESSION_KEY);
  }
  return SecureStore.getItemAsync(SECURE_SESSION_KEY);
}

export async function getStoredUsers(): Promise<User[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
  if (!raw) {
    await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
  return JSON.parse(raw) as User[];
}

export async function saveNewUser(user: User): Promise<void> {
  const users = await getStoredUsers();
  const updated = [...users, user];
  await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
  await AsyncStorage.setItem(getTasksKeyForUser(user.id), JSON.stringify([]));
}

export async function persistSession(session: SessionData | null): Promise<void> {
  if (!session) {
    await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
    await writeSecureToken(null);
    return;
  }
  await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  await writeSecureToken(session.token);
}

export async function loadPersistedSession(): Promise<SessionData | null> {
  const [rawSession, token] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.SESSION),
    readSecureToken(),
  ]);
  if (!rawSession || !token) {
    return null;
  }
  const parsed = JSON.parse(rawSession) as SessionData;
  if (parsed.token !== token) {
    return null;
  }
  return parsed;
}

export async function loadTasks(userId: string): Promise<StudyTask[]> {
  const key = getTasksKeyForUser(userId);
  const raw = await AsyncStorage.getItem(key);
  if (!raw) {
    const initialTasks = userId === DEMO_USER_ID ? DEMO_TASKS : [];
    await AsyncStorage.setItem(key, JSON.stringify(initialTasks));
    return initialTasks;
  }
  return JSON.parse(raw) as StudyTask[];
}

export async function saveTasks(userId: string, tasks: StudyTask[]): Promise<void> {
  await AsyncStorage.setItem(getTasksKeyForUser(userId), JSON.stringify(tasks));
}

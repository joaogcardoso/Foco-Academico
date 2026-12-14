import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SessionData, User } from '../types/models';
import {
  getStoredUsers,
  loadPersistedSession,
  persistSession,
  saveNewUser,
} from '../services/storageService';

interface AuthContextValue {
  session: SessionData | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  clearError: () => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    name: string,
    course: string,
    email: string,
    password: string
  ) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const stored = await loadPersistedSession();
        if (active && stored) {
          setSession(stored);
        }
      } catch {
        if (active) {
          setError('Não foi possível restaurar a sessão salva.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setError(null);
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password.trim()) {
      setError('Preencha o e-mail acadêmico e a senha para acessar.');
      return false;
    }

    if (!normalizedEmail.includes('@')) {
      setError('Informe um endereço de e-mail válido.');
      return false;
    }

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const users = await getStoredUsers();
      const matched = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
      );

      if (!matched) {
        setError('Credenciais inválidas. Confira seu e-mail e senha.');
        return false;
      }

      const newSession: SessionData = {
        token: `sess_${matched.id}_${Date.now()}`,
        user: {
          id: matched.id,
          name: matched.name,
          course: matched.course,
          email: matched.email,
        },
        loggedAt: new Date().toISOString(),
      };

      await persistSession(newSession);
      setSession(newSession);
      return true;
    } catch {
      setError('Falha ao autenticar. Tente novamente.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const register = useCallback(
    async (
      name: string,
      course: string,
      email: string,
      password: string
    ): Promise<boolean> => {
      setError(null);
      const trimmedName = name.trim();
      const trimmedCourse = course.trim();
      const normalizedEmail = email.trim().toLowerCase();

      if (trimmedName.length < 2) {
        setError('Informe seu nome (mínimo de 2 caracteres).');
        return false;
      }

      if (trimmedCourse.length < 2) {
        setError('Informe seu curso ou área de estudo.');
        return false;
      }

      if (!normalizedEmail || !normalizedEmail.includes('@')) {
        setError('Informe um e-mail válido.');
        return false;
      }

      if (password.length < 6) {
        setError('A senha deve conter pelo menos 6 caracteres.');
        return false;
      }

      setIsSubmitting(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 350));
        const users = await getStoredUsers();
        const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);

        if (exists) {
          setError('Este e-mail já está cadastrado.');
          return false;
        }

        const newUser: User = {
          id: `student_${Date.now()}`,
          name: trimmedName,
          course: trimmedCourse,
          email: normalizedEmail,
          password,
        };

        await saveNewUser(newUser);

        const newSession: SessionData = {
          token: `sess_${newUser.id}_${Date.now()}`,
          user: {
            id: newUser.id,
            name: newUser.name,
            course: newUser.course,
            email: newUser.email,
          },
          loggedAt: new Date().toISOString(),
        };

        await persistSession(newSession);
        setSession(newSession);
        return true;
      } catch {
        setError('Não foi possível concluir o cadastro.');
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await persistSession(null);
      setSession(null);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        isSubmitting,
        error,
        clearError,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return ctx;
}

function parseLocalDate(yyyyMmDd: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(yyyyMmDd.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isValidDateInput(yyyyMmDd: string): boolean {
  return parseLocalDate(yyyyMmDd) !== null;
}

export function getOffsetDateString(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDeadlineInfo(
  dueDate: string,
  completed: boolean
): {
  isOverdue: boolean;
  isUrgent: boolean;
  daysDiff: number;
  label: string;
} {
  if (completed) {
    return {
      isOverdue: false,
      isUrgent: false,
      daysDiff: 0,
      label: 'Concluída',
    };
  }

  const target = parseLocalDate(dueDate);
  if (!target) {
    return {
      isOverdue: false,
      isUrgent: false,
      daysDiff: 0,
      label: dueDate,
    };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  const daysDiff = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (daysDiff < 0) {
    const abs = Math.abs(daysDiff);
    return {
      isOverdue: true,
      isUrgent: true,
      daysDiff,
      label: abs === 1 ? 'Atrasada 1 dia' : `Atrasada ${abs} dias`,
    };
  }

  if (daysDiff === 0) {
    return {
      isOverdue: false,
      isUrgent: true,
      daysDiff: 0,
      label: 'Entrega hoje',
    };
  }

  if (daysDiff === 1) {
    return {
      isOverdue: false,
      isUrgent: true,
      daysDiff: 1,
      label: 'Entrega amanhã',
    };
  }

  return {
    isOverdue: false,
    isUrgent: daysDiff <= 3,
    daysDiff,
    label: `Em ${daysDiff} dias`,
  };
}

export function formatBrDate(yyyyMmDd: string): string {
  const parsed = parseLocalDate(yyyyMmDd);
  if (!parsed) return yyyyMmDd;
  return parsed.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });
}

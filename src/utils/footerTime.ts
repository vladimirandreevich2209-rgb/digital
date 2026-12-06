export interface ZoneTimeInfo {
  timeString: string;
  hour: number;
  isDaylight: boolean;
  dayPeriodLabel: 'День' | 'Ночь';
}

export interface VladivostokWorkStatus {
  isOnline: boolean;
  label: string;
  hour: number;
}

export function getZoneHour(date: Date, timeZone: string, fallbackOffsetHours: number): number {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const hourStr = parts.find((p) => p.type === 'hour')?.value;
    if (hourStr !== undefined) {
      const parsed = Number(hourStr);
      if (Number.isFinite(parsed)) {
        return parsed === 24 ? 0 : parsed;
      }
    }
  } catch {
    // Fallback to deterministic UTC offset arithmetic
  }
  const utcHours = date.getUTCHours();
  return ((utcHours + fallbackOffsetHours) % 24 + 24) % 24;
}

export function formatZoneTime(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '--:--:--';
  }
}

export function getZoneTimeInfo(
  date: Date,
  timeZone: string,
  fallbackOffsetHours: number
): ZoneTimeInfo {
  const hour = getZoneHour(date, timeZone, fallbackOffsetHours);
  const isDaylight = hour >= 6 && hour < 20;
  return {
    timeString: formatZoneTime(date, timeZone),
    hour,
    isDaylight,
    dayPeriodLabel: isDaylight ? 'День' : 'Ночь',
  };
}

export function getVladivostokWorkStatus(date: Date): VladivostokWorkStatus {
  const hour = getZoneHour(date, 'Asia/Vladivostok', 10);
  const isOnline = hour >= 9 && hour < 20;
  return {
    isOnline,
    hour,
    label: isOnline
      ? 'На связи во Владивостоке · Ответим за 15 минут'
      : 'Принимаем заявки 24/7 · Ответим утром по ВДК',
  };
}

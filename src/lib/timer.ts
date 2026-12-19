import type { TimerPhase } from '@/src/types';

export function getRemainingMs(
  startedAtIso: string,
  durationMinutes: number,
  nowMs: number = Date.now(),
): number {
  const startedAtMs = Date.parse(startedAtIso);
  if (Number.isNaN(startedAtMs)) {
    return 0;
  }
  const endAtMs = startedAtMs + durationMinutes * 60_000;
  return Math.max(0, endAtMs - nowMs);
}

export function getRemainingSeconds(
  startedAtIso: string,
  durationMinutes: number,
  nowMs: number = Date.now(),
): number {
  const remainingMs = getRemainingMs(startedAtIso, durationMinutes, nowMs);
  return Math.ceil(remainingMs / 1000);
}

export function isAttemptExpired(
  startedAtIso: string,
  durationMinutes: number,
  nowMs: number = Date.now(),
): boolean {
  return getRemainingMs(startedAtIso, durationMinutes, nowMs) <= 0;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  return [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0'),
  ].join(':');
}

export function getTimerPhase(
  remainingSeconds: number,
  warningThresholdMinutes: number,
  criticalThresholdMinutes: number,
): TimerPhase {
  if (remainingSeconds <= criticalThresholdMinutes * 60) {
    return 'critical';
  }
  if (remainingSeconds <= warningThresholdMinutes * 60) {
    return 'warning';
  }
  return 'normal';
}

export function getCooldownRemainingSeconds(
  submittedAtIso: string | null | undefined,
  cooldownSeconds: number,
  nowMs: number = Date.now(),
): number {
  if (!submittedAtIso || cooldownSeconds <= 0) {
    return 0;
  }
  const submittedAtMs = Date.parse(submittedAtIso);
  if (Number.isNaN(submittedAtMs)) {
    return 0;
  }
  const unlockAtMs = submittedAtMs + cooldownSeconds * 1000;
  const remainingMs = Math.max(0, unlockAtMs - nowMs);
  return Math.ceil(remainingMs / 1000);
}

export function formatMinutesSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}


export interface EditWindowResult {
  canEdit: boolean;
  remainingMs: number;
  remainingSeconds: number;
  remainingFormatted: string;
}

export function checkCanEditPost(createdAt: Date | string): EditWindowResult {
  const TEN_MINUTES_MS = 10 * 60 * 1000;
  const createdTime = new Date(createdAt).getTime();
  const now = Date.now();
  const elapsed = now - createdTime;

  const remainingMs = Math.max(0, TEN_MINUTES_MS - elapsed);
  const canEdit = elapsed <= TEN_MINUTES_MS;

  const totalSeconds = Math.floor(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const remainingFormatted = `${minutes}m ${seconds.toString().padStart(2, "0")}s`;

  return {
    canEdit,
    remainingMs,
    remainingSeconds: totalSeconds,
    remainingFormatted,
  };
}

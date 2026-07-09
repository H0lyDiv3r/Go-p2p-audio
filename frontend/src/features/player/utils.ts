export const SPEED_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function fmtTime(seconds: number): string {
    if (!isFinite(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

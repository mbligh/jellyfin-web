/** Parse only a leading date prefix, not dates embedded in an ordinary title. */
export function getCompactEpisodeCaption(name?: string | null, premiereDate?: string | null) {
    const original = name || '';
    const match = original.match(/^(?:S\d+\s*[:.]?E\d+\s*-\s*)?(\d{4}-\d{2}-\d{2})\s+-\s+(.+)$/i);
    if (match && match[2].trim()) {
        return { title: match[2].trim(), date: match[1] };
    }
    return {
        title: original,
        date: premiereDate?.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || ''
    };
}

/** Jellyfin runtimes are in 100-nanosecond ticks. */
export function formatEpisodeDuration(ticks?: number | null): string {
    if (ticks == null || !Number.isFinite(ticks) || ticks <= 0) return '';
    const totalSeconds = Math.floor(ticks / 10000000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const seconds = ('0' + (totalSeconds % 60)).slice(-2);
    return hours
        ? `${hours}:${('0' + minutes).slice(-2)}:${seconds}`
        : `${minutes}:${seconds}`;
}

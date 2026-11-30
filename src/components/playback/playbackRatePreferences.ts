/** Playback speed preferences are stored in the existing per-user display preferences. */
export const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4];

interface PlaybackItem {
    Id?: string | null;
    SeriesId?: string | null;
    MediaType?: string | null;
}

interface Ancestor {
    Id?: string | null;
    Type?: string | null;
}

export function parsePlaybackRate(value: unknown): number | undefined {
    const rate = typeof value === 'string' || typeof value === 'number' ? Number(value) : NaN;
    return playbackRates.includes(rate) ? rate : undefined;
}

export function libraryPlaybackRateKey(libraryId: string): string {
    return 'playbackRate-library-' + libraryId;
}

export function seriesPlaybackRateKey(item?: PlaybackItem | null): string | undefined {
    return item?.MediaType === 'Video' && item.SeriesId
        ? 'playbackRate-series-' + item.SeriesId
        : undefined;
}

/** A manually selected series speed overrides the containing library's default. */
export async function resolvePlaybackRate(
    item: PlaybackItem,
    getPreference: (key: string) => unknown,
    getAncestors: (itemId: string) => Promise<Ancestor[]>
): Promise<number> {
    const seriesKey = seriesPlaybackRateKey(item);
    const seriesRate = seriesKey ? parsePlaybackRate(getPreference(seriesKey)) : undefined;
    if (seriesRate !== undefined) return seriesRate;

    const itemId = item.SeriesId || item.Id;
    if (itemId) {
        try {
            const ancestors = await getAncestors(itemId);
            const library = ancestors.find(ancestor => ancestor.Type === 'CollectionFolder');
            if (library?.Id) {
                return parsePlaybackRate(getPreference(libraryPlaybackRateKey(library.Id))) ?? 1;
            }
        } catch (error) {
            // Failure to resolve the library must not prevent playback.
            console.warn('Unable to resolve playback speed library', error);
        }
    }

    return 1;
}

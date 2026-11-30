import { describe, expect, it, vi } from 'vitest';

import { libraryPlaybackRateKey, parsePlaybackRate, resolvePlaybackRate, seriesPlaybackRateKey } from './playbackRatePreferences';

const episode = { Id: 'episode1', SeriesId: 'channel1', MediaType: 'Video' };
const library = { Id: 'youtube', Type: 'CollectionFolder' };

describe('playback speed preferences', () => {
    it('uses the series override ahead of the library and does not query ancestors', async () => {
        const ancestors = vi.fn().mockResolvedValue([library]);
        const get = (key: string) => key === 'playbackRate-series-channel1' ? '1.75' : '1.25';
        expect(await resolvePlaybackRate(episode, get, ancestors)).toBe(1.75);
        expect(ancestors).not.toHaveBeenCalled();
    });

    it('respects a remembered normal speed even when the library default is faster', async () => {
        expect(await resolvePlaybackRate(episode, () => '1', async () => [library])).toBe(1);
    });

    it('uses the library default for an unwatched channel or another episode of it', async () => {
        const ancestors = vi.fn().mockResolvedValue([{ Id: 'season', Type: 'Season' }, library]);
        const get = (key: string) => key === libraryPlaybackRateKey('youtube') ? '1.5' : undefined;
        expect(await resolvePlaybackRate(episode, get, ancestors)).toBe(1.5);
        expect(await resolvePlaybackRate({ ...episode, Id: 'episode2' }, get, ancestors)).toBe(1.5);
        expect(ancestors).toHaveBeenCalledWith('channel1');
    });

    it('uses the containing library for movies without remembering a movie override', async () => {
        const movie = { Id: 'movie', MediaType: 'Video' };
        expect(seriesPlaybackRateKey(movie)).toBeUndefined();
        expect(await resolvePlaybackRate(movie, () => '0.75', async () => [library])).toBe(0.75);
    });

    it('does not share preferences between channels or libraries', async () => {
        const get = (key: string) => key === 'playbackRate-series-channel1' ? '2' : key === 'playbackRate-library-youtube' ? '1.25' : undefined;
        expect(await resolvePlaybackRate({ ...episode, SeriesId: 'channel2' }, get, async () => [library])).toBe(1.25);
        expect(await resolvePlaybackRate({ ...episode, SeriesId: 'channel3' }, get, async () => [{ Id: 'sports', Type: 'CollectionFolder' }])).toBe(1);
    });

    it('falls back to normal speed for invalid preferences, unknown libraries or API failures', async () => {
        expect(await resolvePlaybackRate(episode, () => 'invalid', async () => [library])).toBe(1);
        expect(await resolvePlaybackRate(episode, () => undefined, async () => [])).toBe(1);
        expect(await resolvePlaybackRate(episode, () => undefined, async () => { throw new Error('offline'); })).toBe(1);
        for (const value of [null, '', 'NaN', 0, -1, 100, Infinity, true]) {
            expect(parsePlaybackRate(value)).toBeUndefined();
        }
    });

    it('shares the same key across episodes but never stores audio or standalone video as a series', () => {
        expect(seriesPlaybackRateKey(episode)).toBe(seriesPlaybackRateKey({ ...episode, Id: 'episode2' }));
        expect(seriesPlaybackRateKey({ ...episode, MediaType: 'Audio' })).toBeUndefined();
        expect(seriesPlaybackRateKey({ Id: 'movie', MediaType: 'Video' })).toBeUndefined();
    });
});

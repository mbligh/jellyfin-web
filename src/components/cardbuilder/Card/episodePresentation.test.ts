import { describe, expect, it } from 'vitest';
import { formatEpisodeDuration, getCompactEpisodeCaption } from './episodePresentation';

describe('compact episode captions', () => {
    it('removes the stored date prefix', () => {
        expect(getCompactEpisodeCaption('2026-11-27 - Mysterious Caves')).toEqual({
            date: '2026-11-27', title: 'Mysterious Caves'
        });
    });
    it('also removes an explicit season and episode prefix', () => {
        expect(getCompactEpisodeCaption('S2026:E112702 - 2026-11-27 - Mysterious Caves')).toEqual({
            date: '2026-11-27', title: 'Mysterious Caves'
        });
    });
    it('uses premiere metadata for ordinary titles without changing them', () => {
        expect(getCompactEpisodeCaption('News from 2026-11-27', '2026-11-28T00:00:00Z')).toEqual({
            date: '2026-11-28', title: 'News from 2026-11-27'
        });
    });
    it('retains the title when no date is available', () => {
        expect(getCompactEpisodeCaption('Episode 1')).toEqual({ date: '', title: 'Episode 1' });
    });
});

describe('episode duration', () => {
    it('formats minutes and seconds', () => {
        expect(formatEpisodeDuration(1478 * 10000000)).toBe('24:38');
    });
    it('formats hours and pads minutes and seconds', () => {
        expect(formatEpisodeDuration(3665 * 10000000)).toBe('1:01:05');
    });
    it('omits missing or invalid durations', () => {
        expect(formatEpisodeDuration(null)).toBe('');
        expect(formatEpisodeDuration(0)).toBe('');
        expect(formatEpisodeDuration(NaN)).toBe('');
    });
});

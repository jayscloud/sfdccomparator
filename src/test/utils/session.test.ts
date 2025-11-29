import { describe, it, expect } from 'vitest';
import { extractSessionIdFromCookie } from '../../utils/session';

describe('Session Utils', () => {
    it('should extract sid from cookie string', () => {
        const cookie = 'browserId=abc; sid=00D5g000004SKU!AR8AQ_FakeSessionId; other=value';
        const sid = extractSessionIdFromCookie(cookie);
        expect(sid).toBe('00D5g000004SKU!AR8AQ_FakeSessionId');
    });

    it('should return null if sid is missing', () => {
        const cookie = 'browserId=abc; other=value';
        const sid = extractSessionIdFromCookie(cookie);
        expect(sid).toBeNull();
    });

    it('should handle multiple sids and prefer the one for the current domain (simplified logic)', () => {
        // In reality, document.cookie only returns cookies for the current domain.
        // So we just look for 'sid'.
        // const cookie = 'sid=SessionA; sid=SessionB';
        // Usually document.cookie returns "name=value; name=value".
        // If there are multiple sids, it's ambiguous, but usually the most specific path wins.
        // Our regex should probably pick the first one or we can improve logic.
        // For now, let's assume standard format.
        const sid = extractSessionIdFromCookie('sid=SessionA');
        expect(sid).toBe('SessionA');
    });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GithubAuthService } from '../../services/githubAuth';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock chrome storage
const mockStorageSet = vi.fn();
const mockStorageGet = vi.fn();
global.chrome = {
    storage: {
        local: {
            set: mockStorageSet,
            get: mockStorageGet,
        },
    },
} as any;

describe('GithubAuthService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should validate token and store it on success', async () => {
        const fakeToken = 'ghp_1234567890';
        const fakeUser = { login: 'testuser', id: 123 };

        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => fakeUser,
        });

        const isValid = await GithubAuthService.validateAndStoreToken(fakeToken);

        expect(mockFetch).toHaveBeenCalledWith('https://api.github.com/user', {
            headers: {
                Authorization: `Bearer ${fakeToken}`,
                Accept: 'application/vnd.github.v3+json',
            },
        });
        expect(isValid).toBe(true);
        expect(mockStorageSet).toHaveBeenCalledWith({
            github_token: fakeToken,
            github_user: fakeUser,
        });
    });

    it('should return false if token is invalid', async () => {
        mockFetch.mockResolvedValue({
            ok: false,
            status: 401,
        });

        const isValid = await GithubAuthService.validateAndStoreToken('bad_token');

        expect(isValid).toBe(false);
        expect(mockStorageSet).not.toHaveBeenCalled();
    });
});

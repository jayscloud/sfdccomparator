import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SalesforceAuthService } from '../../services/salesforceAuth';

// Mock chrome API
const mockLaunchWebAuthFlow = vi.fn();
const mockStorageSet = vi.fn();
const mockStorageGet = vi.fn();

global.chrome = {
    identity: {
        launchWebAuthFlow: mockLaunchWebAuthFlow,
        getRedirectURL: () => 'https://mock-redirect',
    },
    storage: {
        local: {
            set: mockStorageSet,
            get: mockStorageGet,
        },
    },
    runtime: {
        lastError: undefined,
    },
} as any;

describe('SalesforceAuthService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should initiate login flow and store token on success', async () => {
        const fakeToken = 'fake-access-token';
        const fakeRedirectUrl = `https://extension-id.chromiumapp.org/callback#access_token=${fakeToken}&instance_url=https://na1.salesforce.com`;

        mockLaunchWebAuthFlow.mockImplementation((_options, callback) => {
            callback(fakeRedirectUrl);
        });

        const token = await SalesforceAuthService.login();

        expect(mockLaunchWebAuthFlow).toHaveBeenCalledWith(
            expect.objectContaining({
                url: expect.stringContaining('https://login.salesforce.com/services/oauth2/authorize'),
                interactive: true,
            }),
            expect.any(Function)
        );
        expect(token).toBe(fakeToken);
        expect(mockStorageSet).toHaveBeenCalledWith(expect.objectContaining({
            salesforce_token: fakeToken,
        }));
    });

    it('should throw error if auth flow fails', async () => {
        mockLaunchWebAuthFlow.mockImplementation((_options, callback) => {
            callback(undefined); // Error case
        });

        await expect(SalesforceAuthService.login()).rejects.toThrow('Authentication failed');
    });
});

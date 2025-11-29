import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GithubMetadataService } from '../../services/githubMetadata';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock auth service
vi.mock('../../services/githubAuth', () => ({
    GithubAuthService: {
        getToken: vi.fn().mockResolvedValue('fake-gh-token'),
    },
}));

describe('GithubMetadataService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should list contents of a directory', async () => {
        const fakeContents = [
            { name: 'force-app', type: 'dir', path: 'force-app' },
            { name: 'README.md', type: 'file', path: 'README.md' },
        ];

        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => fakeContents,
        });

        const contents = await GithubMetadataService.getRepoContent('owner/repo', '');

        expect(mockFetch).toHaveBeenCalledWith(
            'https://api.github.com/repos/owner/repo/contents/',
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: 'Bearer fake-gh-token',
                }),
            })
        );
        expect(contents).toEqual(fakeContents);
    });

    it('should get file content (raw)', async () => {
        const fakeContent = 'public class MyClass {}';

        mockFetch.mockResolvedValue({
            ok: true,
            text: async () => fakeContent,
        });

        // We use the raw header or download_url. 
        // Usually API returns JSON with content encoded in base64.
        // Or we can use the "raw" media type header.
        const content = await GithubMetadataService.getFileContent('owner/repo', 'classes/MyClass.cls');

        expect(mockFetch).toHaveBeenCalledWith(
            'https://api.github.com/repos/owner/repo/contents/classes/MyClass.cls',
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: 'Bearer fake-gh-token',
                    Accept: 'application/vnd.github.v3.raw',
                }),
            })
        );
        expect(content).toBe(fakeContent);
    });
});

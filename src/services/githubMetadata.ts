import { GithubAuthService } from './githubAuth';

export interface GithubContent {
    name: string;
    type: 'file' | 'dir';
    path: string;
    download_url?: string;
}

export class GithubMetadataService {
    static async getRepoContent(repo: string, path: string = ''): Promise<GithubContent[]> {
        const token = await GithubAuthService.getToken();
        const headers: HeadersInit = {
            Accept: 'application/vnd.github.v3+json',
        };
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        // Ensure path doesn't start with /
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        const url = `https://api.github.com/repos/${repo}/contents/${cleanPath}`;

        const response = await fetch(url, { headers });
        if (!response.ok) {
            throw new Error(`Failed to fetch GitHub content: ${response.statusText}`);
        }

        return await response.json();
    }

    static async getFileContent(repo: string, path: string): Promise<string> {
        const token = await GithubAuthService.getToken();
        const headers: HeadersInit = {
            Accept: 'application/vnd.github.v3.raw', // Request raw content
        };
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        const url = `https://api.github.com/repos/${repo}/contents/${cleanPath}`;

        const response = await fetch(url, { headers });
        if (!response.ok) {
            throw new Error(`Failed to fetch GitHub file: ${response.statusText}`);
        }

        return await response.text();
    }
}

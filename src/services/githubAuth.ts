export class GithubAuthService {
    static async validateAndStoreToken(token: string): Promise<boolean> {
        try {
            const response = await fetch('https://api.github.com/user', {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/vnd.github.v3+json',
                },
            });

            if (response.ok) {
                const user = await response.json();
                await chrome.storage.local.set({
                    github_token: token,
                    github_user: user,
                });
                return true;
            }
            return false;
        } catch (error) {
            console.error('GitHub Auth Error:', error);
            return false;
        }
    }

    static async getToken(): Promise<string | null> {
        const result = await chrome.storage.local.get('github_token');
        return (result.github_token as string) || null;
    }
}

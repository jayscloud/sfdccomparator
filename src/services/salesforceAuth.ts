export class SalesforceAuthService {
    private static CLIENT_ID = 'YOUR_CONNECTED_APP_CLIENT_ID'; // Placeholder
    private static REDIRECT_URI = (typeof chrome !== 'undefined' && chrome.identity) ? chrome.identity.getRedirectURL() : 'http://localhost';

    static async login(): Promise<string> {
        const authUrl = new URL('https://login.salesforce.com/services/oauth2/authorize');
        authUrl.searchParams.append('client_id', this.CLIENT_ID);
        authUrl.searchParams.append('response_type', 'token');
        authUrl.searchParams.append('redirect_uri', this.REDIRECT_URI);
        authUrl.searchParams.append('prompt', 'login consent');

        return new Promise((resolve, reject) => {
            chrome.identity.launchWebAuthFlow(
                {
                    url: authUrl.toString(),
                    interactive: true,
                },
                (redirectUrl) => {
                    if (chrome.runtime.lastError || !redirectUrl) {
                        reject(new Error(chrome.runtime.lastError?.message || 'Authentication failed'));
                        return;
                    }

                    // Parse token from redirect URL
                    const url = new URL(redirectUrl);
                    const hashParams = new URLSearchParams(url.hash.substring(1)); // Remove #
                    const accessToken = hashParams.get('access_token');
                    const instanceUrl = hashParams.get('instance_url');

                    if (accessToken) {
                        chrome.storage.local.set({
                            salesforce_token: accessToken,
                            salesforce_instance_url: instanceUrl,
                        });
                        resolve(accessToken);
                    } else {
                        reject(new Error('No access token found in response'));
                    }
                }
            );
        });
    }

    static async getToken(): Promise<string | null> {
        const result = await chrome.storage.local.get('salesforce_token');
        return (result.salesforce_token as string) || null;
    }

    static async getInstanceUrl(): Promise<string | null> {
        const result = await chrome.storage.local.get('salesforce_instance_url');
        return (result.salesforce_instance_url as string) || null;
    }
}

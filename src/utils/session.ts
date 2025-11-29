export const extractSessionIdFromCookie = (cookieString: string): string | null => {
    const match = cookieString.match(/(^|;\s*)sid=([^;]*)/);
    return match ? match[2] : null;
};

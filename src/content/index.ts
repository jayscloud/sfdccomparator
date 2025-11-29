import { extractSessionIdFromCookie } from '../utils/session';
import { injectButton } from './button';

console.log('SF Metadata Compare: Content Script Loaded');

// Inject the collapsible button on Salesforce pages
function tryInjectButton() {
    console.log('SF Metadata Compare: Attempting to inject button');
    console.log('SF Metadata Compare: Hostname:', window.location.hostname);

    if (window.location.hostname.includes('salesforce.com') ||
        window.location.hostname.includes('force.com')) {
        console.log('SF Metadata Compare: Salesforce page detected, injecting button');
        try {
            injectButton();
            console.log('SF Metadata Compare: Button injected successfully');
        } catch (error) {
            console.error('SF Metadata Compare: Error injecting button:', error);
        }
    } else {
        console.log('SF Metadata Compare: Not a Salesforce page');
    }
}

// Wait for page to load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryInjectButton);
} else {
    tryInjectButton();
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'GET_SESSION') {
        const sid = extractSessionIdFromCookie(document.cookie);
        const domain = window.location.hostname;
        sendResponse({ sid, domain });
    }
    return true;
});

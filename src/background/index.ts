console.log('Background script loaded');

// Listen for messages
chrome.runtime.onMessage.addListener((message: unknown, _sender: chrome.runtime.MessageSender, sendResponse: (response?: unknown) => void) => {
    console.log('Received message:', message);

    // Handle opening the compare tab
    if (typeof message === 'object' && message !== null && 'type' in message) {
        const msg = message as { type: string };
        if (msg.type === 'OPEN_COMPARE_TAB') {
            // Create a new tab with the extension's full page
            chrome.tabs.create({
                url: chrome.runtime.getURL('index.html')
            });
            sendResponse({ status: 'tab_opened' });
            return true;
        }
    }

    sendResponse({ status: 'received' });
    return true;
});

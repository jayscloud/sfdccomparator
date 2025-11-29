import React from 'react';

export const PopupView: React.FC = () => {
    const openFullPage = () => {
        chrome.tabs.create({
            url: chrome.runtime.getURL('index.html')
        });
        window.close();
    };

    return (
        <div className="w-[400px] p-6 bg-white">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-[#080707] mb-2">SF Metadata Compare</h1>
                <p className="text-sm text-[#706e6b] mb-6">
                    Compare Salesforce metadata between orgs and version control
                </p>

                <div className="space-y-3">
                    <button
                        onClick={openFullPage}
                        className="w-full slds-button slds-button-brand py-3 text-base"
                    >
                        Open Metadata Comparison
                    </button>

                    <div className="pt-4 border-t border-[#c9c7c5]">
                        <p className="text-xs text-[#706e6b] mb-2">
                            💡 <strong>Tip:</strong> On Salesforce pages, look for the blue arrow button on the right side
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

import React from 'react';

interface HeaderProps {
    orgName?: string;
    username?: string;
    isConnected: boolean;
    onLogin: () => void;
}

export const Header: React.FC<HeaderProps> = ({ orgName, username, isConnected, onLogin }) => {
    return (
        <header className="bg-white border-b border-[#c9c7c5] shadow-sm">
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                <div>
                    <h1 className="text-xl font-bold text-[#080707]">SF Metadata Compare</h1>
                    {isConnected ? (
                        <div className="text-sm text-[#706e6b] mt-1">
                            <span className="font-medium text-[#0176d3]">Source:</span> {orgName || 'Unknown Org'}
                            {username && <span className="ml-2">({username})</span>}
                        </div>
                    ) : (
                        <div className="text-sm text-[#c23934] mt-1">Not connected to Source Org</div>
                    )}
                </div>
                {!isConnected && (
                    <button
                        onClick={onLogin}
                        className="slds-button slds-button-brand"
                    >
                        Login to Source
                    </button>
                )}
            </div>
        </header>
    );
};

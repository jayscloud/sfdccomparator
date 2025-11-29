import React from 'react';

export type TargetType = 'org' | 'git' | 'manual';

interface TargetSelectorProps {
    selectedType: TargetType;
    onSelect: (type: TargetType) => void;
}

export const TargetSelector: React.FC<TargetSelectorProps> = ({ selectedType, onSelect }) => {
    const tabs: { id: TargetType; label: string }[] = [
        { id: 'org', label: 'Target Org' },
        { id: 'git', label: 'Version Control' },
        { id: 'manual', label: 'Manual Input' },
    ];

    return (
        <div className="flex border-b border-[#c9c7c5]">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    className={`flex-1 py-3 px-4 text-sm font-medium transition-all ${selectedType === tab.id
                            ? 'border-b-2 border-[#0176d3] text-[#0176d3] bg-white'
                            : 'text-[#706e6b] hover:text-[#080707] hover:bg-[#f3f2f2]'
                        }`}
                    onClick={() => onSelect(tab.id)}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
};

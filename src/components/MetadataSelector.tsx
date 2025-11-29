import React, { useState, useEffect } from 'react';
import { SalesforceMetadataService } from '../services/salesforceMetadata';

interface MetadataSelectorProps {
    onSelect: (type: string, item: string) => void;
}

export const MetadataSelector: React.FC<MetadataSelectorProps> = ({ onSelect }) => {
    const [types, setTypes] = useState<string[]>([]);
    const [items, setItems] = useState<string[]>([]);
    const [selectedType, setSelectedType] = useState('');
    const [selectedItem, setSelectedItem] = useState('');
    const [loadingTypes, setLoadingTypes] = useState(false);
    const [loadingItems, setLoadingItems] = useState(false);
    const [typeSearch, setTypeSearch] = useState('');
    const [itemSearch, setItemSearch] = useState('');

    useEffect(() => {
        loadTypes();
    }, []);

    const loadTypes = async () => {
        setLoadingTypes(true);
        try {
            const list = await SalesforceMetadataService.listMetadataTypes();
            setTypes(list);
        } catch (error) {
            console.error('Failed to load types', error);
        } finally {
            setLoadingTypes(false);
        }
    };

    const handleTypeSelect = async (type: string) => {
        setSelectedType(type);
        setSelectedItem('');
        setItems([]);
        setLoadingItems(true);
        try {
            const list = await SalesforceMetadataService.listMetadataItems(type);
            setItems(list);
        } catch (error) {
            console.error('Failed to load items', error);
        } finally {
            setLoadingItems(false);
        }
    };

    const filteredTypes = types.filter(t => t.toLowerCase().includes(typeSearch.toLowerCase()));
    const filteredItems = items.filter(i => i.toLowerCase().includes(itemSearch.toLowerCase()));

    return (
        <div className="space-y-4">
            {/* Type Selector */}
            <div>
                <label className="block text-sm font-medium text-[#080707] mb-2">Metadata Type</label>
                <input
                    type="text"
                    placeholder="Search Type..."
                    className="slds-input w-full mb-2"
                    value={typeSearch}
                    onChange={(e) => setTypeSearch(e.target.value)}
                />
                {loadingTypes ? (
                    <div className="text-sm text-[#706e6b] p-2">Loading types...</div>
                ) : (
                    <select
                        className="slds-input w-full"
                        value={selectedType}
                        onChange={(e) => handleTypeSelect(e.target.value)}
                        size={5}
                    >
                        <option value="">-- Select Type --</option>
                        {filteredTypes.map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                )}
            </div>

            {/* Item Selector */}
            {selectedType && (
                <div>
                    <label className="block text-sm font-medium text-[#080707] mb-2">Metadata Item</label>
                    <input
                        type="text"
                        placeholder="Search Item..."
                        className="slds-input w-full mb-2"
                        value={itemSearch}
                        onChange={(e) => setItemSearch(e.target.value)}
                    />
                    {loadingItems ? (
                        <div className="text-sm text-[#706e6b] p-2">Loading items...</div>
                    ) : (
                        <>
                            <select
                                className="slds-input w-full"
                                value={selectedItem}
                                onChange={(e) => {
                                    setSelectedItem(e.target.value);
                                    onSelect(selectedType, e.target.value);
                                }}
                                size={10}
                            >
                                <option value="">-- Select Item --</option>
                                {filteredItems.map(i => (
                                    <option key={i} value={i}>{i}</option>
                                ))}
                            </select>
                            {filteredItems.length === 0 && !loadingItems && (
                                <div className="text-sm text-[#706e6b] p-2 text-center">No items found</div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

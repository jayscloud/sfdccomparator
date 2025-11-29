import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SalesforceAuthService } from './services/salesforceAuth';
import { SalesforceMetadataService } from './services/salesforceMetadata';
import { DiffViewer } from './components/DiffViewer';

type TargetType = 'org' | 'git';

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [orgName, setOrgName] = useState<string>('');

  // Source
  const [sourceTypes, setSourceTypes] = useState<string[]>([]);
  const [sourceItems, setSourceItems] = useState<string[]>([]);
  const [selectedSourceType, setSelectedSourceType] = useState('');
  const [selectedSourceItem, setSelectedSourceItem] = useState('');
  const [sourceContent, setSourceContent] = useState('');
  const [loadingSourceTypes, setLoadingSourceTypes] = useState(false);
  const [loadingSourceItems, setLoadingSourceItems] = useState(false);
  const [loadingSourceContent, setLoadingSourceContent] = useState(false);

  // Target
  const [targetType, setTargetType] = useState<TargetType>('org');
  const [targetContent, setTargetContent] = useState('');

  // Diff
  const [showDiff, setShowDiff] = useState(false);

  useEffect(() => {
    checkConnection();
  }, []);

  useEffect(() => {
    if (isConnected) {
      loadSourceTypes();
    }
  }, [isConnected]);

  const checkConnection = async () => {
    const token = await SalesforceAuthService.getToken();
    if (token) {
      setIsConnected(true);
      setOrgName('Connected Org');
    } else {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_SESSION' }, (response) => {
            if (chrome.runtime.lastError) return;
            if (response && response.sid) {
              setIsConnected(true);
              setOrgName(response.domain);
            }
          });
        }
      });
    }
  };

  const handleLogin = async () => {
    try {
      await SalesforceAuthService.login();
      checkConnection();
    } catch (error) {
      console.error('Login failed', error);
      alert('Login failed');
    }
  };

  const loadSourceTypes = async () => {
    setLoadingSourceTypes(true);
    try {
      const types = await SalesforceMetadataService.listMetadataTypes();
      setSourceTypes(types);
    } catch (error) {
      console.error('Failed to load types', error);
    } finally {
      setLoadingSourceTypes(false);
    }
  };

  const handleSourceTypeChange = async (type: string) => {
    setSelectedSourceType(type);
    setSelectedSourceItem('');
    setSourceItems([]);
    setSourceContent('');

    if (!type) return;

    setLoadingSourceItems(true);
    try {
      const items = await SalesforceMetadataService.listMetadataItems(type);
      setSourceItems(items);
    } catch (error) {
      console.error('Failed to load items', error);
    } finally {
      setLoadingSourceItems(false);
    }
  };

  const handleSourceItemChange = async (item: string) => {
    setSelectedSourceItem(item);
    setSourceContent('');

    if (!item || !selectedSourceType) return;

    setLoadingSourceContent(true);
    try {
      const content = await SalesforceMetadataService.getMetadataContent(selectedSourceType, item);
      setSourceContent(content);
    } catch (error) {
      console.error('Failed to load content', error);
      alert('Failed to fetch metadata content');
    } finally {
      setLoadingSourceContent(false);
    }
  };

  const handleCompare = () => {
    if (!sourceContent || !targetContent) {
      alert('Please provide both source and target content');
      return;
    }
    setShowDiff(true);
  };

  return (
    <div className="flex flex-col h-screen bg-[#f3f2f2]">
      <Header
        isConnected={isConnected}
        orgName={orgName}
        onLogin={handleLogin}
      />

      <main className="flex-1 flex flex-col max-w-7xl w-full mx-auto p-6 gap-4 overflow-hidden">
        {/* Metadata Selection Row - Horizontal Layout */}
        <div className="grid grid-cols-2 gap-6 flex-shrink-0">
          {/* Source Section - Horizontal */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-[#080707] whitespace-nowrap">SOURCE METADATA</span>

            <select
              className="slds-input flex-1 text-sm"
              value={selectedSourceType}
              onChange={(e) => handleSourceTypeChange(e.target.value)}
              disabled={loadingSourceTypes}
            >
              <option value="">-- Select Type --</option>
              {sourceTypes.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            {selectedSourceType && (
              <select
                className="slds-input flex-1 text-sm"
                value={selectedSourceItem}
                onChange={(e) => handleSourceItemChange(e.target.value)}
                disabled={loadingSourceItems}
              >
                <option value="">-- Select Metadata --</option>
                {sourceItems.map(i => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            )}
          </div>

          {/* Target Section - Horizontal */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-[#080707] whitespace-nowrap">SELECTED TARGET</span>

            <div className="flex gap-2 flex-1">
              <button
                className={`flex-1 py-2 px-4 text-sm font-medium border transition-all ${targetType === 'org'
                    ? 'bg-[#0176d3] text-white border-[#0176d3]'
                    : 'bg-white text-[#080707] border-[#c9c7c5] hover:bg-[#f3f2f2]'
                  }`}
                style={{ borderRadius: '0.25rem' }}
                onClick={() => setTargetType('org')}
              >
                Target Org
              </button>
              <button
                className={`flex-1 py-2 px-4 text-sm font-medium border transition-all ${targetType === 'git'
                    ? 'bg-[#0176d3] text-white border-[#0176d3]'
                    : 'bg-white text-[#080707] border-[#c9c7c5] hover:bg-[#f3f2f2]'
                  }`}
                style={{ borderRadius: '0.25rem' }}
                onClick={() => setTargetType('git')}
              >
                Version Control
              </button>
            </div>
          </div>
        </div>

        {/* Comparison Boxes */}
        <div className="grid grid-cols-2 gap-6 flex-1 min-h-0">
          {/* Source Box */}
          <div className="flex flex-col bg-white border border-[#c9c7c5] rounded shadow-sm">
            <div className="px-4 py-3 border-b border-[#c9c7c5] bg-[#fafaf9] flex justify-between items-center flex-shrink-0">
              <h3 className="text-xs font-semibold text-[#080707] uppercase tracking-wide">
                SOURCE: {orgName || 'NOT CONNECTED'}
              </h3>
              {loadingSourceContent && (
                <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-[#0176d3]"></div>
              )}
            </div>
            <div className="flex-1 min-h-0">
              <textarea
                className="w-full h-full p-4 font-mono text-xs border-0 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#0176d3] resize-none bg-white"
                value={sourceContent}
                onChange={(e) => setSourceContent(e.target.value)}
                placeholder="Source metadata will appear here after selection, or paste manually..."
              />
            </div>
          </div>

          {/* Target Box */}
          <div className="flex flex-col bg-white border border-[#c9c7c5] rounded shadow-sm">
            <div className="px-4 py-3 border-b border-[#c9c7c5] bg-[#fafaf9] flex-shrink-0">
              <h3 className="text-xs font-semibold text-[#080707] uppercase tracking-wide">
                TARGET: {targetType === 'org' ? 'TARGET ORG' : 'VERSION CONTROL'}
              </h3>
            </div>
            <div className="flex-1 min-h-0">
              <textarea
                className="w-full h-full p-4 font-mono text-xs border-0 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#0176d3] resize-none bg-white"
                value={targetContent}
                onChange={(e) => setTargetContent(e.target.value)}
                placeholder="Paste target metadata here for comparison..."
              />
            </div>
          </div>
        </div>

        {/* Compare Button */}
        {sourceContent && targetContent && !showDiff && (
          <div className="text-center flex-shrink-0 pb-2">
            <button
              className="slds-button slds-button-brand px-8 py-3 text-sm font-semibold"
              onClick={handleCompare}
            >
              Compare Metadata
            </button>
          </div>
        )}

        {/* Diff View */}
        {showDiff && (
          <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#c9c7c5] rounded shadow-sm">
            <div className="px-4 py-3 border-b border-[#c9c7c5] bg-[#fafaf9] flex justify-between items-center flex-shrink-0">
              <h3 className="text-xs font-semibold text-[#080707] uppercase tracking-wide">COMPARISON RESULTS</h3>
              <button
                className="text-xs text-[#0176d3] hover:underline font-medium"
                onClick={() => setShowDiff(false)}
              >
                ← Back to Edit
              </button>
            </div>
            <div className="flex-1 overflow-auto">
              <DiffViewer
                oldValue={sourceContent}
                newValue={targetContent}
                leftTitle="Source"
                rightTitle="Target"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

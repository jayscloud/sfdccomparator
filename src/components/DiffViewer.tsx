import React from 'react';
import ReactDiffViewer from 'react-diff-viewer-continued';

interface DiffViewerProps {
    oldValue: string;
    newValue: string;
    leftTitle?: string;
    rightTitle?: string;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({ oldValue, newValue, leftTitle, rightTitle }) => {
    return (
        <div className="border rounded shadow-sm overflow-hidden text-sm">
            <ReactDiffViewer
                oldValue={oldValue}
                newValue={newValue}
                splitView={true}
                leftTitle={leftTitle}
                rightTitle={rightTitle}
                useDarkTheme={false}
                styles={{
                    variables: {
                        light: {
                            diffViewerBackground: '#fff',
                            diffViewerTitleBackground: '#f8f9fa',
                            diffViewerTitleColor: '#212529',
                            diffViewerTitleBorderColor: '#dee2e6',
                        }
                    }
                }}
            />
        </div>
    );
};

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PopupView } from '../components/PopupView';
import '../index.css';

// Check if we're in a popup or full page
const isPopup = window.location.search.includes('popup=true') ||
    window.innerWidth < 500;

if (isPopup) {
    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <PopupView />
        </StrictMode>,
    );
} else {
    // Import and render the full App
    import('../App').then(({ default: App }) => {
        createRoot(document.getElementById('root')!).render(
            <StrictMode>
                <App />
            </StrictMode>,
        );
    });
}

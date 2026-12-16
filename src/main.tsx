import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {
  loadThemeModePreference,
  resolveSeasonalTheme,
  resolveThemeMode,
} from './utils/themes';

const initialTheme = resolveSeasonalTheme({
  now: new Date(),
  search: typeof window !== 'undefined' ? window.location.search : '',
});
const initialMode = resolveThemeMode(initialTheme, loadThemeModePreference());
document.documentElement.setAttribute('data-seasonal-theme', initialTheme.id);
document.documentElement.setAttribute('data-theme-mode', initialMode);

createRoot(document.getElementById('root')!).render(<App />);

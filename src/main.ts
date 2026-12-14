import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import './styles/main.css';
import { $ } from './common/dom';
import { initChecker } from './features/checker';
import { initGenerator } from './features/generator';
import { initNavigation } from './features/navigation';
import { initPreferences } from './features/preferences';
import { initTicker } from './features/ticker';

// Order matters: language first (labels), generator before navigation (it applies ?mode= that the URL sync reads).
await initPreferences();
initGenerator();
initChecker();
initNavigation();
initTicker();
$('year').textContent = String(new Date().getFullYear());

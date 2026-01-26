import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
// Import fab-3d-viewer - it auto-registers the web component on import
import '@trimble/fab-3d-viewer';
// Import Modus 2.0 web components loader
import { defineCustomElements } from '@trimble-oss/moduswebcomponents/loader';
import { locale } from 'devextreme/localization';
import { AppModule } from './app/app.module';

// Initialize theme before app bootstrap - use system preference only
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const themeToSet = prefersDark ? 'modus-modern-dark' : 'modus-modern-light';

document.documentElement.setAttribute('data-theme', themeToSet);
document.body.setAttribute('data-theme', themeToSet);

// Initialize DevExtreme theme before app bootstrap
const isDarkMode = themeToSet.includes('dark');
const dxThemeName = isDarkMode ? 'material.blue.dark' : 'material.blue.light';
document.documentElement.setAttribute('dx-theme', dxThemeName);
document.body.setAttribute('dx-theme', dxThemeName);

// Load DevExtreme theme CSS synchronously before bootstrap
const dxThemeLink = document.createElement('link');
dxThemeLink.id = 'dx-theme-link';
dxThemeLink.rel = 'stylesheet';
dxThemeLink.type = 'text/css';
dxThemeLink.href = isDarkMode 
  ? '/assets/devextreme/dx.material.blue.dark.css'
  : '/assets/devextreme/dx.material.blue.light.css';
document.head.appendChild(dxThemeLink);

// FAB 3D Viewer web component is auto-registered when @trimble/fab-3d-viewer is imported

// Set DevExtreme to use browser's locale for date formatting
locale(navigator.language);

// =============================================================================
// COMPONENT SYSTEM TOGGLE
// =============================================================================
// Check localStorage preference BEFORE Angular bootstraps
// - 'modus2': Register Modus 2.0 web components (they will override Modusy selectors)
// - 'modusy' or not set: Don't register, use Modusy Angular components
// =============================================================================
const componentSystem = localStorage.getItem('fabui-design-component-system');
const useModus2 = componentSystem === 'modus2';

if (useModus2) {
  // Register Modus 2.0 web components BEFORE Angular bootstraps
  // This makes the browser recognize <modus-wc-button> etc. as web components
  // Angular's Modusy components will still be imported, but the web components
  // will render first due to how custom elements work
  defineCustomElements();
  console.log(
    '%c[fabui-design] 🌐 MODUS 2.0 MODE - Web components registered',
    'color: #1e8e3e; font-weight: bold; font-size: 14px'
  );
} else {
  console.log(
    '%c[fabui-design] 🅰️ MODUSY MODE - Using Angular components',
    'color: #1565c0; font-weight: bold; font-size: 14px'
  );
}

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => {
    throw new Error(`Bootstrap failed: ${err}`);
  });

import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { defineFabViewer3D } from '@trimble/fab-3d-viewer';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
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

// Register FAB 3D Viewer web component from npm package
defineFabViewer3D();

// Register Modus 1.0 web components (standard pattern used in HCUI, ECUI, SXUI)
defineCustomElements(window);

// Set DevExtreme to use browser's locale for date formatting
locale(navigator.language);

// Bootstrap Angular application
platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => {
    console.error('[BOOTSTRAP] Failed:', err);
    throw new Error(`Bootstrap failed: ${err}`);
  });

import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { defineCustomElements } from '@trimble-oss/moduswebcomponents/loader';
import { defineFabViewer3D } from '@trimble/fab-3d-viewer';
import { locale } from 'devextreme/localization';
import { AppModule } from './app/app.module';

// Note: FAB UI uses Modus 2.0 (@trimble-oss/moduswebcomponents-angular)
// The defineCustomElements() call IS needed to register the web components!
defineCustomElements();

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
// Currently using local tarball, will switch to published package later
defineFabViewer3D();

// Force light mode until dark mode is fully implemented
document.documentElement.setAttribute('data-theme', 'modus-modern-light');

// Set DevExtreme to use browser's locale for date formatting
locale(navigator.language);

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => {
    // Log bootstrap errors using Logger utility
    // In production, this would be sent to error tracking service
    throw new Error(`Bootstrap failed: ${err}`);
  });

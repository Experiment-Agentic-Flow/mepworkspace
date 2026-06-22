import { provideZoneChangeDetection } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { locale } from 'devextreme/localization';
import { AppModule } from './app/app.module';

import '@trimble/fab-3d-viewer'; // This registers the web component globally, so it can be used in any template without importing a module
import { defineFabViewer3D } from '@trimble/fab-3d-viewer';

defineFabViewer3D();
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

// Auto-dismiss DevExtreme trial banner (devs without a local license key).
// The banner re-creates itself whenever a DX component initialises, so we use
// a MutationObserver to catch it immediately and click the close button (short delay so the close control is ready).
(function dismissDxBanner() {
  function tryDismiss() {
    const banner = document.querySelector('dx-license');
    if (!(banner instanceof HTMLElement)) return;
    const closeBtn = banner.lastElementChild;
    if (closeBtn instanceof HTMLElement) {
      setTimeout(() => closeBtn.click(), 300);
    }
  }
  const obs = new MutationObserver(() => tryDismiss());
  obs.observe(document.body, { childList: true, subtree: true });
  tryDismiss();
})();

// Modus 2.0: do not call defineCustomElements() here — use ModusAngularComponentsModule
// in app.module.ts only. Duplicate registration breaks switches, badges, progress, etc.
// See apps/fabui-design/docs/troubleshooting/MODUS-2.0-FIX.md

platformBrowserDynamic()
  .bootstrapModule(AppModule, { applicationProviders: [provideZoneChangeDetection()] })
  .catch((err) => {
    throw new Error(`Bootstrap failed: ${err}`);
  });

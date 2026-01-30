// #region agent log
// HYPOTHESIS T/U/V: Detect global state before any module loads
// This runs BEFORE fab-3d-viewer is imported to see what Cursor's Electron provides
const _browserType = (window as any).process?.type ? 'electron' : ((navigator.userAgent.includes('CursorBrowser') || (window as any).__CURSOR_BROWSER__) ? 'cursor-embedded' : 'chrome');
fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'main.ts:top:globalState',message:'Global state BEFORE fab-3d-viewer import',data:{browserType:_browserType,hasExports:typeof (globalThis as any).exports !== 'undefined',hasModule:typeof (globalThis as any).module !== 'undefined',hasRequire:typeof (globalThis as any).require !== 'undefined',hasProcess:typeof (globalThis as any).process !== 'undefined',userAgent:navigator.userAgent.substring(0,100),globalKeys:Object.keys(globalThis).filter(k=>['exports','module','require','process','__dirname','__filename'].includes(k))},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'T'})}).catch(()=>{});
// #endregion

import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

// #region agent log
// Log state AFTER Angular import but BEFORE fab-3d-viewer
fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'main.ts:afterAngular:globalState',message:'Global state AFTER Angular import, BEFORE fab-3d-viewer',data:{hasExports:typeof (globalThis as any).exports !== 'undefined',hasModule:typeof (globalThis as any).module !== 'undefined',hasRequire:typeof (globalThis as any).require !== 'undefined',exportsValue:typeof (globalThis as any).exports === 'object' ? Object.keys((globalThis as any).exports || {}).slice(0,10) : String((globalThis as any).exports),requireType:typeof (globalThis as any).require},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'T'})}).catch(()=>{});
// #endregion

// Import fab-3d-viewer - it auto-registers the web component on import
import '@trimble/fab-3d-viewer';

// #region agent log
// Log state AFTER fab-3d-viewer import
fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'main.ts:afterFab3d:globalState',message:'Global state AFTER fab-3d-viewer import',data:{hasExports:typeof (globalThis as any).exports !== 'undefined',hasModule:typeof (globalThis as any).module !== 'undefined',hasRequire:typeof (globalThis as any).require !== 'undefined',tcFabViewerDefined:typeof customElements !== 'undefined' && customElements.get('tc-fab-viewer-3d') !== undefined},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'T,V'})}).catch(()=>{});
// #endregion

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
// MODUS 2.0 WEB COMPONENTS REGISTRATION
// =============================================================================
// Always register Modus 2.0 web components because the main app layout
// (navbar, side-navigation) requires them regardless of component system toggle.
// The toggle only affects individual page content components.
// =============================================================================
defineCustomElements();

const componentSystem = localStorage.getItem('fabui-design-component-system');
const useModus2 = componentSystem === 'modus2';

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => {
    throw new Error(`Bootstrap failed: ${err}`);
  });

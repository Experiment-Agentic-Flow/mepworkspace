import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { defineCustomElements } from '@trimble-oss/moduswebcomponents/loader';
import { defineFabViewer3D } from '@trimble/fab-3d-viewer';
import { locale } from 'devextreme/localization';
import { AppModule } from './app/app.module';

// #region agent log
fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'main.ts:7',message:'main.ts execution started',data:{timestamp:Date.now(),customElementsAvailable:typeof customElements !== 'undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
// #endregion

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

// Set DevExtreme to use browser's locale for date formatting
locale(navigator.language);

// Bootstrap Angular AFTER Modus web components are registered
// This prevents the race condition where Angular renders before components exist
// Note: defineCustomElements() may return void or Promise - wrap in Promise.resolve to handle both
const modusInit = Promise.resolve(defineCustomElements());

modusInit.then(() => {
  // #region agent log
  const modusWcButtonDefined = typeof customElements !== 'undefined' && customElements.get('modus-wc-button') !== undefined;
  const modusWcTextInputDefined = typeof customElements !== 'undefined' && customElements.get('modus-wc-text-input') !== undefined;
  const log2 = {location:'main.ts:43',message:'After defineCustomElements() - checking custom elements',data:{modusWcButtonDefined,modusWcTextInputDefined,customElementsAvailable:typeof customElements !== 'undefined'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'};
  console.log('[DEBUG] After defineCustomElements():', log2);
  if (!modusWcButtonDefined) {
    console.error('[DEBUG] ERROR: modus-wc-button NOT registered after defineCustomElements()!');
  } else {
    console.log('[DEBUG] SUCCESS: modus-wc-button is registered!');
  }
  fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(log2)}).catch(()=>{});
  // #endregion

  // Bootstrap Angular application
  platformBrowserDynamic()
    .bootstrapModule(AppModule)
    .then(() => {
      // #region agent log
      const modusWcButtonDefinedAfter = typeof customElements !== 'undefined' && customElements.get('modus-wc-button') !== undefined;
      const modusWcTextInputDefinedAfter = typeof customElements !== 'undefined' && customElements.get('modus-wc-text-input') !== undefined;
      
      // Check if Modus CSS is loaded - check both external and inline stylesheets
      let modusCssLoaded = false;
      let modusCssHref = '';
      const allStylesheetInfo: any[] = [];
      try {
        Array.from(document.styleSheets).forEach((sheet: any, index: number) => {
          try {
            const info: any = { index, href: sheet.href || 'inline', rules: 0 };
            if (sheet.href) {
              info.href = sheet.href;
              if (sheet.href.includes('modus-wc-styles') || sheet.href.includes('moduswebcomponents')) {
                modusCssLoaded = true;
                modusCssHref = sheet.href;
              }
            } else {
              // Inline stylesheet - check if it contains Modus styles
              try {
                const rules = sheet.cssRules || sheet.rules || [];
                info.rules = rules.length;
                if (rules.length > 0) {
                  const firstRule = rules[0];
                  const ruleText = firstRule.cssText || '';
                  if (ruleText.includes('modus') || ruleText.includes('--modus')) {
                    modusCssLoaded = true;
                    modusCssHref = 'inline (contains Modus styles)';
                  }
                }
              } catch (e) {
                // Can't access rules (cross-origin or security restriction)
              }
            }
            allStylesheetInfo.push(info);
          } catch (e) {
            // Cross-origin, skip
          }
        });
      } catch (e) {
        console.warn('[DEBUG] Error checking CSS:', e);
      }
      
      const log3 = {location:'main.ts:62',message:'Angular bootstrap completed',data:{modusWcButtonDefined:modusWcButtonDefinedAfter,modusWcTextInputDefined:modusWcTextInputDefinedAfter,modusCssLoaded,modusCssHref,totalStylesheets:allStylesheetInfo.length,stylesheetInfo:allStylesheetInfo.slice(0,10)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'};
      console.log('[DEBUG] After bootstrap:', log3);
      console.log('[DEBUG] All stylesheet info:', JSON.stringify(allStylesheetInfo, null, 2));
      if (!modusWcButtonDefinedAfter) {
        console.error('[DEBUG] ERROR: modus-wc-button STILL NOT registered after Angular bootstrap!');
      } else {
        console.log('[DEBUG] SUCCESS: modus-wc-button is registered!');
      }
      if (!modusCssLoaded) {
        console.error('[DEBUG] WARNING: modus-wc-styles.css NOT found in loaded stylesheets!');
      } else {
        console.log('[DEBUG] SUCCESS: Modus CSS is loaded:', modusCssHref);
      }
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(log3)}).catch(()=>{});
      // #endregion
    })
    .catch((err) => {
      // #region agent log
      const log4 = {location:'main.ts:70',message:'Bootstrap error',data:{error:err?.message || String(err),stack:err?.stack},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'};
      console.log('[DEBUG]', log4);
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(log4)}).catch(()=>{});
      // #endregion
      console.error('[BOOTSTRAP] Failed:', err);
      throw new Error(`Bootstrap failed: ${err}`);
    });
}).catch((err) => {
  console.error('[MODUS INIT] Failed to initialize Modus components:', err);
  throw err;
});

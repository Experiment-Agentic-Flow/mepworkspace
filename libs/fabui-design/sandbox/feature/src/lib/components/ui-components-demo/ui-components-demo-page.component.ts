import { UiComponentsDemoComponent } from './ui-components-demo.component';

// #region agent log
fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'ui-components-demo-page.component.ts:1',message:'Page component module loading',data:{hasUiComponentsDemoComponent:!!UiComponentsDemoComponent,componentName:UiComponentsDemoComponent?.name,componentType:typeof UiComponentsDemoComponent,componentKeys:Object.keys(UiComponentsDemoComponent || {}).slice(0,10)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
// #endregion

// Re-export as the page component
export { UiComponentsDemoComponent as UiComponentsDemoPageComponent };

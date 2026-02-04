import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { defineCustomElements } from '@trimble-oss/moduswebcomponents/loader';
import '@trimble/fab-3d-viewer'; // Import fab-3d-viewer - it auto-registers the web component on import
import { locale } from 'devextreme/localization';
import { AppModule } from './app/app.module';

// Note: FAB UI uses Modus 2.0 (@trimble-oss/moduswebcomponents-angular)
// The defineCustomElements() call IS needed to register the web components!
defineCustomElements();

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

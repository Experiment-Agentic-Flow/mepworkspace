import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { defineCustomElements } from '@trimble-oss/moduswebcomponents/loader';
import { AppModule } from './app/app.module';

// Note: FAB UI uses Modus 2.0 (@trimble-oss/moduswebcomponents-angular)
// The defineCustomElements() call IS needed to register the web components!
defineCustomElements();
platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));

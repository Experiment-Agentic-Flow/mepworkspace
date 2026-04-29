import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

import { enableProdMode } from '@angular/core';

import { environment } from './environments/environment';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

if (environment.production) {
  enableProdMode();
}

defineCustomElements();

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

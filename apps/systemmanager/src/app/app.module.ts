/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { TeklamepSystemmanagerShellModule } from '@hcworkspace/teklamep/systemmanager/shell';

import { AppComponent } from './app.component';
import { httpLoader } from './transloco.loader';
import { TranslocoConfig, TRANSLOCO_CONFIG, TranslocoModule } from '@ngneat/transloco';
import { environment } from '../environments/environment';
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, HttpClientModule, TeklamepSystemmanagerShellModule, TranslocoModule],
  providers: [
    httpLoader,
    {
      provide: TRANSLOCO_CONFIG,
      useValue: {
        availableLangs: ['en'],
        reRenderOnLangChange: true,
        fallbackLang: 'en',
        defaultLang: 'en',
        prodMode: environment.production,
        scopeStrategy: 'shared'
      } as TranslocoConfig
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}

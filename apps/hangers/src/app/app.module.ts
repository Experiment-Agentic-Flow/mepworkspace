/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';

import { HangersDataAccessModule } from '@hcworkspace/hangers/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { environment } from '../environments/environment';
import { httpLoader } from './transloco.loader';
import { TRANSLOCO_CONFIG, TranslocoConfig, TranslocoModule } from '@ngneat/transloco';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    StoreModule.forRoot([]),
    EffectsModule.forRoot([]),
    RouterModule.forRoot([], { relativeLinkResolution: 'legacy' }),
    HangersDataAccessModule.forRoot(),
    TranslocoModule,
  ],
  providers: [
    { provide: 'calculationApiURL', useValue: environment.apiUrl },
    httpLoader,
    {
      provide: TRANSLOCO_CONFIG,
      useValue: {
        availableLangs: ['en'],
        reRenderOnLangChange: true,
        fallbackLang: 'en',
        defaultLang: 'en',
        prodMode: environment.production,
        scopeStrategy: 'shared',
      } as TranslocoConfig,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

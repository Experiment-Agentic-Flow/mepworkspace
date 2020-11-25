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
import { HangersConfigService } from '@hcworkspace/hangers/data-access';
import { environment } from '../environments/environment';
import { httpLoader } from './transloco.loader';
import { TRANSLOCO_CONFIG, TranslocoConfig, TranslocoModule } from '@ngneat/transloco';


@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    StoreModule.forRoot([]),
    EffectsModule.forRoot([]),
    RouterModule.forRoot([]),
    HangersDataAccessModule.forRoot(HangersConfigService),
    TranslocoModule
  ],
  providers: [ httpLoader,
    {
      provide: TRANSLOCO_CONFIG,
      useValue: {
        availableLangs: ['en, fr, nl'],
        reRenderOnLangChange: true,
        fallbackLang: 'en',
        defaultLang: 'en',
        prodMode: environment.production,
        scopeStrategy: 'shared'
      } as TranslocoConfig
    }],
  bootstrap: [AppComponent]
})
export class AppModule {}

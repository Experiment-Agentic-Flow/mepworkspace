/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule, ErrorHandler } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

import { PsProductSelectorShellModule } from '@contentselectorworkspacenew/ps/product-selector-shell';
import {
  SharedErrorModule,
  ErrorHandlerService
} from '@contentselectorworkspacenew/shared/error';
import { environment } from '../environments/environment';
import { TRANSLOCO_CONFIG, TranslocoConfig, TranslocoModule } from '@ngneat/transloco';
import { httpLoader } from './transloco.loader';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    RouterModule.forRoot([]),
    EffectsModule.forRoot([]),
    StoreModule.forRoot({}, {
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      }
    }),
    StoreDevtoolsModule.instrument({ name: 'Product Selector', maxAge: 50 }),
    SharedErrorModule,
    PsProductSelectorShellModule,
    TranslocoModule
  ],
  providers: [ErrorHandlerService,
    { provide: ErrorHandler, useClass: ErrorHandlerService },
    { provide: 'msdsApiUrl', useValue: environment.apiUrl },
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
    }],
  bootstrap: [AppComponent]
})
export class AppModule { }

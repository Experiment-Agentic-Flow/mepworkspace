/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule, ErrorHandler } from '@angular/core';
import {
  AuthorizationInterceptor,
  TeklamepQuickconnectorShellModule,
} from '@hcworkspace/teklamep/quickconnector/shell';
import { RouterModule } from '@angular/router';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

import { AppComponent } from './app.component';
import { environment } from '../environments/environment';
import { TeklamepSharedErrorModule, ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { TranslocoModule, TRANSLOCO_CONFIG, TranslocoConfig } from '@ngneat/transloco';
import { httpLoader } from './transloco.loader';
import { HTTP_INTERCEPTORS } from '@angular/common/http';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    TeklamepQuickconnectorShellModule,
    TeklamepSharedErrorModule,
    RouterModule.forRoot([], { relativeLinkResolution: 'legacy' }),
    EffectsModule.forRoot([]),
    StoreModule.forRoot(
      {},
      {
        runtimeChecks: {
          strictStateImmutability: false,
          strictActionImmutability: false,
          strictStateSerializability: false,
          strictActionSerializability: false,
        },
      }
    ),
    StoreDevtoolsModule.instrument({ name: 'Quick Connector', maxAge: 50 }),
    TranslocoModule,
  ],
  providers: [
    ErrorHandlerService,
    { provide: ErrorHandler, useClass: ErrorHandlerService },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthorizationInterceptor,
      multi: true,
    },
    { provide: 'nsApiUrl', useValue: environment.nsApiUrl },
    { provide: 'discoveryApiUrl', useValue: environment.discoveryApiUrl },
    { provide: 'trimbleIdentityUrl', useValue: environment.trimbleIdentityUrl },
    { provide: 'gainsightKey', useValue: environment.gainsightKey },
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

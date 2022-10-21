/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule, ErrorHandler } from '@angular/core';
import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EffectsModule } from '@ngrx/effects';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { TeklamepElementselectorShellModule } from '@hcworkspace/teklamep/elementselector/shell';
import {
  TeklamepSharedErrorModule,
  ErrorHandlerService,
  HttpErrorInterceptor,
} from '@hcworkspace/teklamep/shared/error';
import { environment } from '../environments/environment';
import { httpLoader } from './transloco.loader';
import { TRANSLOCO_CONFIG, TranslocoConfig, TranslocoModule } from '@ngneat/transloco';
import { AuthorizationInterceptor, CacheInterceptor } from '@hcworkspace/teklamep/shared/content-service';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    EffectsModule.forRoot([]),
    RouterModule.forRoot([], { relativeLinkResolution: 'legacy' }),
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
    StoreDevtoolsModule.instrument({ name: 'Element Selector', maxAge: 50 }),
    TeklamepElementselectorShellModule,
    TeklamepSharedErrorModule,
    TranslocoModule,
  ],
  providers: [
    ErrorHandlerService,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthorizationInterceptor,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpErrorInterceptor,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: CacheInterceptor,
      multi: true,
    },
    { provide: ErrorHandler, useClass: ErrorHandlerService },
    { provide: 'topazV3ApiUrl', useValue: environment.topazV3ApiUrl },
    { provide: 'trimbleIdentityUrl', useValue: environment.trimbleIdentityUrl },
    { provide: 'predefinedServiceUrl', useValue: environment.predefinedServiceUrl },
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

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { ErrorHandler, NgModule } from '@angular/core';
import { TeklamepContentBrowserShellModule } from '@hcworkspace/teklamep/contentbrowser/shell';
import { AppComponent } from './app.component';
import { httpLoader } from './transloco.loader';
import { TRANSLOCO_CONFIG, TranslocoConfig, TranslocoModule } from '@ngneat/transloco';
import { environment } from '../environments/environment';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import {
  ErrorHandlerService,
  HttpErrorInterceptor,
  TeklamepSharedErrorModule,
} from '@hcworkspace/teklamep/shared/error';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { AuthorizationInterceptor, CacheInterceptor } from '@hcworkspace/teklamep/shared/content-service';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    TeklamepContentBrowserShellModule,
    TeklamepSharedErrorModule,
    TranslocoModule,
    HttpClientModule,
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
    StoreDevtoolsModule.instrument({ name: 'Content Browser', maxAge: 50 }),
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
    { provide: 'trimbleIdentityUrl', useValue: environment.trimbleIdentityUrl },
    { provide: 'predefinedServiceUrl', useValue: environment.predefinedServiceUrl },
    { provide: 'topazV3ApiUrl', useValue: environment.topazV3ApiUrl },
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

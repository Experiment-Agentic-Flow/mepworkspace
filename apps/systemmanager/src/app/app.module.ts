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
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { AuthorizationInterceptor } from 'libs/teklamep/shared/content-service/src/lib/interceptors/authorization-interceptor.service';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    TeklamepSystemmanagerShellModule,
    TranslocoModule,
    StoreModule.forRoot([]),
    EffectsModule.forRoot([]),
  ],
  providers: [
    httpLoader,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthorizationInterceptor,
      multi: true,
    },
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
    { provide: 'trimbleIdentityUrl', useValue: environment.trimbleIdentityUrl },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

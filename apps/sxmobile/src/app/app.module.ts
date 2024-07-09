import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { AppRoutingModule } from "./app-routing.module";
import { CommonModule } from "@angular/common";
import { HTTP_INTERCEPTORS, HttpClientModule } from "@angular/common/http";
import { provideTransloco, TranslocoModule } from "@ngneat/transloco";
import { provideTranslocoLocale, TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from "@hcworkspace/shared/platform/tokens";
import * as env from '../environments/environment';
import {
  HttpInterceptService,
  MepAuthenticateEffects, SharedMepAuthenticateDataAccessModule
} from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';
import { EffectsModule } from "@ngrx/effects";
import { StoreModule } from "@ngrx/store";
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { TERMS_CONFIG_COMMON_TAG } from "@hcworkspace/shared/platform/terms-of-service/tokens";
import { metaReducers, reducers } from './+state/app.reducer';
import { ServiceWorkerModule } from '@angular/service-worker';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    CommonModule,
    HttpClientModule,
    AppRoutingModule,
    RouterModule.forRoot([], {}),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: true,
        strictActionImmutability: true,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: env.environment.production,
      registrationStrategy: 'registerWhenStable:30000'
    }),
    EffectsModule.forRoot([MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  providers: [
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => env.environment.type,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => env.environment.region,
    },
    {
      provide: TERMS_CONFIG_COMMON_TAG,
      useFactory: () => env.environment.termsCommonTag,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader
    }),
    provideTranslocoLocale(),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

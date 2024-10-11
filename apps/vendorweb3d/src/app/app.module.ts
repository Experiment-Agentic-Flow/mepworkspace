import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { provideTransloco, TranslocoModule } from '@ngneat/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import * as env from '../environments/environment';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { metaReducers, reducers } from './+state/app.reducer';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Vendorweb3dHomePageDataAccessModule } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { Vendorweb3dHomePageFeatureModule } from '@hcworkspace/vendorweb3d/homepage/feature';
import { Vendorweb3dSearchDataAccessModule } from '@hcworkspace/vendorweb3d/search/data-access';
import { Vendorweb3dSearchFeatureModule } from '@hcworkspace/vendorweb3d/search/feature';
import { Vendorweb3dManufacturersDataAccessModule } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Vendorweb3dManufacturersFeatureModule } from '@hcworkspace/vendorweb3d/manufacturers/feature';
import { Vendorweb3dRequestLicenseFeatureModule } from '@hcworkspace/vendorweb3d/request-license/feature';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import { mepEmailConfig } from './module-configs/mep-email.config';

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
    EffectsModule.forRoot([MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    Vendorweb3dHomePageDataAccessModule,
    Vendorweb3dHomePageFeatureModule,
    Vendorweb3dSearchDataAccessModule,
    Vendorweb3dSearchFeatureModule,
    Vendorweb3dManufacturersDataAccessModule,
    Vendorweb3dManufacturersFeatureModule,
    Vendorweb3dRequestLicenseFeatureModule,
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
    {
      provide: MepEmailConfig,
      useValue: mepEmailConfig,
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

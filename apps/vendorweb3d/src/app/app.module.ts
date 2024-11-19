import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { provideTransloco, TranslocoModule } from '@ngneat/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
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
import { Vendorweb3dHomePageDataAccessModule } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { Vendorweb3dHomePageFeatureModule } from '@hcworkspace/vendorweb3d/homepage/feature';
import { Vendorweb3dSearchDataAccessModule } from '@hcworkspace/vendorweb3d/search/data-access';
import { Vendorweb3dSearchFeatureModule } from '@hcworkspace/vendorweb3d/search/feature';
import { Vendorweb3dManufacturersDataAccessModule } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Vendorweb3dManufacturersFeatureModule } from '@hcworkspace/vendorweb3d/manufacturers/feature';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { loggerConfig } from './module-configs/logger.config';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';

import {
  SharedApplicationSettingsDataAccessModule,
  StateService as AppSettingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/application-settings/data-access';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
import { navigationConfig } from './module-configs/navigation.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { NavigationStateService } from './module-services/navigation-state.service';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import { LoginOrchestrationStateService } from './module-services/login-orchestration-state.service';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
import { Vendorweb3dRequestLicenseFeatureModule } from '@hcworkspace/vendorweb3d/request-license/feature';
import { Vendorweb3dRequestLicenseDataAccessModule } from '@hcworkspace/vendorweb3d/request-license/data-access';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ErrorHandlingInterceptorService } from './module-services/error-handling-interceptor.service';
import { DxToastModule } from 'devextreme-angular';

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
    EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedApplicationNavigationFeatureModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    !env.environment.production ? StoreDevtoolsModule.instrument({ connectInZone: true }) : [],
    TranslocoModule,
    TranslocoLocaleModule,
    Vendorweb3dHomePageDataAccessModule,
    Vendorweb3dHomePageFeatureModule,
    Vendorweb3dSearchDataAccessModule,
    Vendorweb3dSearchFeatureModule,
    Vendorweb3dManufacturersDataAccessModule,
    Vendorweb3dManufacturersFeatureModule,
    Vendorweb3dRequestLicenseFeatureModule,
    Vendorweb3dRequestLicenseDataAccessModule,
    SharedUserInterfaceMepSpinnerModule,
    DxToastModule,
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
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorHandlingInterceptorService,
      multi: true,
    },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
    { provide: AppSettingsDataAccessStateServiceInterface, useExisting: ApplicationSettingsDataAccessStateService },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

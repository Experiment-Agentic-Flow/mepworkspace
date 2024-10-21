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
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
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
import { TermsStateService } from './module-services/terms-state.service';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import { LoginOrchestrationStateService } from './module-services/login-orchestration-state.service';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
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
    EffectsModule.forRoot([MepAuthenticateEffects, LoginOrchestrationEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedTermsOfServiceDataAccessModule,
    SharedApplicationNavigationFeatureModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    TranslocoModule,
    TranslocoLocaleModule,
    Vendorweb3dHomePageDataAccessModule,
    Vendorweb3dHomePageFeatureModule,
    Vendorweb3dSearchDataAccessModule,
    Vendorweb3dSearchFeatureModule,
    Vendorweb3dManufacturersDataAccessModule,
    Vendorweb3dManufacturersFeatureModule,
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
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
    { provide: AppSettingsDataAccessStateServiceInterface, useExisting: ApplicationSettingsDataAccessStateService },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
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

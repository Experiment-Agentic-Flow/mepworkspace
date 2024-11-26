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
import { ServiceWorkerModule } from '@angular/service-worker';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import { navigationConfig } from './module-configs/navigation.config';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { loggerConfig } from './module-configs/logger.config';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TermsStateService } from './module-services/terms-state.service';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import {
  SharedApplicationSettingsDataAccessModule,
  StateService as AppSettingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SxmobileProjectsDataAccessModule } from '@hcworkspace/sxmobile/projects/data-access';
import { SxmobileProjectsFeatureModule } from '@hcworkspace/sxmobile/projects/feature';
import { AppEndpointModule } from './app-endpoint.module';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SidebarComponent } from "./sidebar/sidebar.component";
import { SxmobileRequisitionsDataAccessModule } from "@hcworkspace/sxmobile/requisitions/data-access";
import { SxmobileRequisitionsFeatureModule } from "@hcworkspace/sxmobile/requisitions/feature";
import { SxmobileQuickListFeatureModule } from '@hcworkspace/sxmobile/quick-list/feature';

@NgModule({
  declarations: [
    AppComponent,
    SidebarComponent,
  ],
  imports: [
    AppEndpointModule,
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
      registrationStrategy: 'registerWhenStable:30000',
    }),
    EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    TranslocoModule,
    TranslocoLocaleModule,
    SharedApplicationNavigationFeatureModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule,
    !env.environment.production ? StoreDevtoolsModule.instrument({ connectInZone: true }) : [],
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedPlatformGainsightUtilModule,
    SxmobileProjectsDataAccessModule,
    SxmobileProjectsFeatureModule,
    SxmobileRequisitionsDataAccessModule,
    SxmobileRequisitionsFeatureModule,
    SxmobileQuickListFeatureModule,
    DxSelectBoxModule,
    DxTemplateModule,
    SharedUserInterfaceMepSpinnerModule,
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
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
    { provide: AppSettingsDataAccessStateServiceInterface, useExisting: ApplicationSettingsDataAccessStateService },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

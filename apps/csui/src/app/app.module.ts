import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';

import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
// eslint-disable-next-line @nrwl/nx/enforce-module-boundaries
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
import { StateService as AppSettingsDataAccessStateServiceInterface } from '@hcworkspace/shared/application-settings/data-access';

import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { SharedApplicationLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/application/login-orchestration/data-access';
import {
  HttpInterceptService,
  SharedMepAuthenticateDataAccessModule,
  MepAuthenticateEffects,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import * as env from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { gainsightConfig } from './module-configs/gainsight.config';
import { loggerConfig } from './module-configs/logger.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { termsConfig } from './module-configs/terms.config';
import { hvacStandardsConfig } from './module-configs/hvacStandards.config';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import { FeatureFlagsApiService } from './module-services/feature-flags-api.service';
import { FeatureFlagsAuthService } from './module-services/feature-flags-auth.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { TermsStateService } from './module-services/terms-state.service';
import { TranslocoRootModule } from './transloco-root.module';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { StateService as SharedLoginOrchestrationStateServiceInterface } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { mepEmailConfig } from './module-configs/mep-email.config';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import {
  AdditionalProjectFieldsService,
  SharedHvacStandardsFeatureModule
} from '@hcworkspace/shared/hvac/standards/feature';
import { SharedHvacStandardsDataAccessModule } from '@hcworkspace/shared/hvac/standards/data-access';
import {
  StateService as SharedHvacStandardsFeatureStateServiceInterface,
} from '@hcworkspace/shared/hvac/standards/feature';
import {
  SharedPlatformProjectsFeatureModule,
  StateService as SharedProjectsStateServiceInterface
} from '@hcworkspace/shared/platform/projects/feature'
import { ProjectsStateService } from './module-services/project-state.service'
import {
  StateService as SharedHvacSettingsFeatureStateServiceInterface,
} from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { HvacStandardsFeatureStateService } from './module-services/hvac-standards-feature-state.service';
import { HvacSettingsStateService } from './module-services/hvac-settings-state.service';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import {
  SharedLegacyUtilsCommonModule,
  StateService as UtilsCommonStateServiceInterface,
} from '@hcworkspace/shared/legacy/utils-common';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import { ProfilesConfig, ProjectsConfig, SharedPlatformProjectsDataAccessModule } from '@hcworkspace/shared/platform/projects/data-access';
import { projectsConfig } from './module-configs/projects.config';
import { profilesConfig } from './module-configs/profiles.config';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsService, SharedProjectsDesktopUiProjectsDataAccessModule } from '@hcworkspace/spdui/projects/data-access';
import { ManageProjectService as ManageProjectServiceInterface } from '@hcworkspace/shared/platform/projects/feature';
import { ProjectsService as ProjectsServiceInterface } from '@hcworkspace/shared/platform/projects/data-access';



@NgModule({
  declarations: [AppComponent],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
    { provide: AppSettingsDataAccessStateServiceInterface, useExisting: ApplicationSettingsDataAccessStateService },
    { provide: MepFeatureApi, useExisting: FeatureFlagsApiService },
    { provide: MepFeatureAuthApi, useExisting: FeatureFlagsAuthService },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    {
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
    {
      provide: ProjectsConfig,
      useValue: projectsConfig,
    },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    {
      provide: MepEmailConfig,
      useValue: mepEmailConfig,
    },
    {
      provide: ProfilesConfig,
      useValue: profilesConfig,
    },
    { provide: SharedHvacStandardsFeatureStateServiceInterface, useExisting: HvacStandardsFeatureStateService },
    { provide: SharedHvacSettingsFeatureStateServiceInterface, useExisting: HvacSettingsStateService },
    { provide: SharedProjectsStateServiceInterface, useExisting: ProjectsStateService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: ProjectsServiceInterface, useExisting: ProjectsService },
    { provide: ManageProjectServiceInterface, useExisting: AdditionalProjectFieldsService },
  ],
  imports: [
    BrowserModule,
    CommonModule,
    HttpClientModule,
    SharedPlatformProjectsDataAccessModule,
    SharedHvacStandardsFeatureModule,
    SharedHvacStandardsDataAccessModule.forRoot(hvacStandardsConfig),
    AppRoutingModule,
    RouterModule.forRoot([], { relativeLinkResolution: 'legacy' }),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    TranslocoRootModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedApplicationNavigationFeatureModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedGainsightDataAccessModule,
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    SharedLegacyUtilsCommonModule,
    SharedPlatformProjectsModelModule,
    SharedPlatformProjectsFeatureModule,
    SharedProjectsDesktopUiProjectsDataAccessModule,
  ],

  bootstrap: [AppComponent],
})
export class AppModule { }

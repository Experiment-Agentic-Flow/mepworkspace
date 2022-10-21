import { CommonModule } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FlexLayoutModule } from '@angular/flex-layout';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import {
  HttpInterceptService, MepAuthenticateEffects, SharedMepAuthenticateDataAccessModule
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ProjectsService as DesktopProjectsService, SharedProjectsDesktopUiProjectsDataAccessModule
} from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import {
  ManageProcurementProjectService, SharedProjectsDesktopUiProjectsFeatureModule, StateService as ProjectFeatureStateServiceInterface
} from '@hcworkspace/shared-projects-desktop-ui/projects/feature';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { StateService as ApplicationSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
import { StateService as ApplicationSettingsDataAccessStateServiceInterface } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule
} from '@hcworkspace/shared/feature-flags/data-access';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/login-orchestration/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { SharedNavigationDataAccessModule } from '@hcworkspace/shared/navigation/data-access';
import { NAVIGATION_STATE_SERVICE, SharedNavigationFeatureModule } from '@hcworkspace/shared/navigation/feature';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { ProjectsConfig, ProjectsService } from '@hcworkspace/shared/projects/data-access';
import {
  ManageProjectService,
  StateService as ProjectSharedFeatureStateServiceInterface
} from '@hcworkspace/shared/projects/feature';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { DataPersistence } from '@nrwl/angular';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { StateService as SharedLoginOrchestrationStateServiceInterface } from '@hcworkspace/shared/login-orchestration/data-access';
import * as env from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { gainsightConfig } from './module-configs/gainsight.config';
import { loggerConfig } from './module-configs/logger.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { projectsConfig } from './module-configs/projects.config';
import { termsConfig } from './module-configs/terms.config';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import { FeatureFlagsApiService } from './module-services/feature-flags-api.service';
import { FeatureFlagsAuthService } from './module-services/feature-flags-auth.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { ProcurementProjectsStateService } from './module-services/procurement-projects-state.service';
import { TermsStateService } from './module-services/terms-state.service';
import { TranslocoRootModule } from './transloco-root.module';

import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';

@NgModule({
  declarations: [AppComponent],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    { provide: ApplicationSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
    { provide: ApplicationSettingsDataAccessStateServiceInterface, useExisting: ApplicationSettingsDataAccessStateService },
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
      provide: ProjectSharedFeatureStateServiceInterface,
      useExisting: ProcurementProjectsStateService,
    },

    {
      provide: ProjectFeatureStateServiceInterface,
      useExisting: ProcurementProjectsStateService,
    },
    {
      provide: ProjectsConfig,
      useValue: projectsConfig,
    },
    {
      provide: ProjectsService,
      useExisting: DesktopProjectsService,
    },
    {
      provide: ManageProjectService,
      useExisting: ManageProcurementProjectService,
    },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
  ],
  imports: [
    BrowserModule,
    CommonModule,
    FlexLayoutModule,
    HttpClientModule,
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
    EffectsModule.forRoot([DataPersistence, LoginOrchestrationEffects, OrchestrationEffects, MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    TranslocoModule,
    TranslocoLocaleModule.init(),
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    TranslocoRootModule,
    SharedLoginOrchestrationDataAccessModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedNavigationFeatureModule,
    SharedNavigationDataAccessModule.forRoot(navigationConfig),
    SharedGainsightDataAccessModule,
    SharedProjectsDesktopUiProjectsDataAccessModule,
    SharedProjectsDesktopUiProjectsFeatureModule,
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
  ],

  bootstrap: [AppComponent],
})
export class AppModule {}

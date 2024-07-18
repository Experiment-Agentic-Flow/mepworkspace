import { CommonModule } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ProjectsService as DesktopProjectsService,
  SharedProjectsDesktopUiProjectsDataAccessModule,
} from '@hcworkspace/spdui/projects/data-access';
import {
  ManageProcurementProjectService,
  SharedProjectsDesktopUiProjectsFeatureModule,
  StateService as ProjectFeatureStateServiceInterface,
} from '@hcworkspace/spdui/projects/feature';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { FeatureFlagsApiService } from './module-services/feature-flags-api.service';
import { FeatureFlagsAuthService } from './module-services/feature-flags-auth.service';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { ProjectsConfig, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import {
  ManageProjectService,
  StateService as ProjectSharedFeatureStateServiceInterface,
} from '@hcworkspace/shared/platform/projects/feature';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { provideTransloco } from '@ngneat/transloco';
import { provideTranslocoLocale } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { environment } from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { loggerConfig } from './module-configs/logger.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { navigationConfig } from './module-configs/navigation.config';
import { projectsConfig } from './module-configs/projects.config';
import { NavigationStateService } from './module-services/navigation-state.service';
import { ProcurementProjectsStateService } from './module-services/procurement-projects-state.service';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { AppEndpointModule } from './app-endpoint.module';

@NgModule({
  declarations: [AppComponent],
  providers: [
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => environment.type,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => environment.region,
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
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    {
      provide: ProjectSharedFeatureStateServiceInterface,
      useExisting: ProcurementProjectsStateService,
    },

    {
      provide: ProjectFeatureStateServiceInterface,
      useExisting: ProcurementProjectsStateService,
    },
    { provide: MepFeatureApi, useExisting: FeatureFlagsApiService },
    { provide: MepFeatureAuthApi, useExisting: FeatureFlagsAuthService },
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
  ],
  imports: [
    AppEndpointModule,
    BrowserModule,
    CommonModule,
    HttpClientModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    RouterModule.forRoot([], {}),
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
    !environment.production ? StoreDevtoolsModule.instrument({connectInZone: true}) : [],
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedLegacyUiModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedApplicationNavigationFeatureModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedPlatformGainsightUtilModule,
    SharedProjectsDesktopUiProjectsDataAccessModule,
    SharedProjectsDesktopUiProjectsFeatureModule,
  ],

  bootstrap: [AppComponent],
})
export class AppModule {}

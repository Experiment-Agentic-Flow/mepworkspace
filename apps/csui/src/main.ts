import { CommonModule, DatePipe } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { enableProdMode, importProvidersFrom } from '@angular/core';
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { StateService as SharedHvacSettingsFeatureStateServiceInterface } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import {
  HvacProjectsService,
  SharedHvacStandardsDataAccessModule,
} from '@hcworkspace/shared/hvac/standards/data-access';
import {
  AdditionalProjectFieldsService,
  StateService as SharedHvacStandardsFeatureStateServiceInterface,
} from '@hcworkspace/shared/hvac/standards/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  SharedLegacyUtilsCommonModule,
  StateService as UtilsCommonStateServiceInterface,
} from '@hcworkspace/shared/legacy/utils-common';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsConfig, ProjectsEffects, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import {
  ManageProjectService as ManageProjectServiceInterface,
  SharedPlatformProjectsFeatureModule,
  StateService as SharedProjectsStateServiceInterface,
} from '@hcworkspace/shared/platform/projects/feature';
import { SharedTermsOfServiceDataAccessModule } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { metaReducers, reducers } from './app/+state/app.reducer';
import { LoginOrchestrationEffects } from './app/+state/login-orchestration/login-orchestration.effects';
import { AppEndpointModule } from './app/app-endpoint.module';
import { AppComponent } from './app/app.component';
import { applicationSettingsConfig } from './app/module-configs/application-settings.config';
import { featureFlagsConfig } from './app/module-configs/feature-flags.config';
import { hvacStandardsConfig } from './app/module-configs/hvacStandards.config';
import { logrocketDataAccessConfig } from './app/module-configs/logrocket-data-access.config';
import { mepAuthenticateDataAccessConfig } from './app/module-configs/mep-authenticate-data-access.config';
import { mepEmailConfig } from './app/module-configs/mep-email.config';
import { mepLicenseConfig } from './app/module-configs/mep-license.config';
import { navigationConfig } from './app/module-configs/navigation.config';
import { projectsConfig } from './app/module-configs/projects.config';
import { userSettingsConfig } from './app/module-configs/user-settings.config';
import { HvacSettingsStateService } from './app/module-services/hvac-settings-state.service';
import { HvacStandardsFeatureStateService } from './app/module-services/hvac-standards-feature-state.service';
import { LoginOrchestrationStateService } from './app/module-services/login-ochestration-state.service';
import { NavigationStateService } from './app/module-services/navigation-state.service';
import { ProjectsStateService } from './app/module-services/project-state.service';
import { UtilsCommonStateService } from './app/module-services/utils-common-state.service';
import { routes } from './app/routes';
import { TranslocoHttpLoader, getTranslocoConfig } from './app/transloco-root.module';
import { environment } from './environments/environment';

if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
  providers: [
    DatePipe,
    importProvidersFrom(
      AppEndpointModule,
      BrowserModule,
      BrowserAnimationsModule,
      CommonModule,
      SharedHvacStandardsDataAccessModule.forRoot(hvacStandardsConfig),
      RouterModule.forRoot(routes, {}),
      StoreModule.forRoot(reducers, {
        metaReducers,
        runtimeChecks: {
          strictStateImmutability: true,
          strictActionImmutability: true,
          strictStateSerializability: false,
          strictActionSerializability: false,
        },
      }),
      AngularSvgIconModule.forRoot({
        loader: {
          provide: SvgLoader,
          useClass: SvgCustomLoader,
          deps: [HttpClient],
        },
      }),
      EffectsModule.forFeature([ProjectsEffects]),
      EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
      SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
      !environment.production ? StoreDevtoolsModule.instrument({ connectInZone: true }) : [],
      SharedMepLicenseFeatureModule,
      SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
      SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
      SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
      SharedTermsOfServiceDataAccessModule,
      SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
      TranslocoModule,
      TranslocoLocaleModule,
      SharedApplicationLoginOrchestrationDataAccessModule,
      SharedLegacyUiModule,
      SharedUserInterfaceMepNavigationBreadcrumbsModule,
      SharedApplicationNavigationFeatureModule,
      SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
      SharedPlatformGainsightUtilModule,
      SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
      SharedLegacyUtilsCommonModule,
      SharedPlatformProjectsFeatureModule
    ),
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => environment.type,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => environment.region,
    },
    {
      provide: TERMS_CONFIG_COMMON_TAG,
      useFactory: () => environment.termsCommonTag,
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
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
    { provide: SharedHvacStandardsFeatureStateServiceInterface, useExisting: HvacStandardsFeatureStateService },
    { provide: SharedHvacSettingsFeatureStateServiceInterface, useExisting: HvacSettingsStateService },
    { provide: SharedProjectsStateServiceInterface, useExisting: ProjectsStateService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: ProjectsService, useExisting: HvacProjectsService },
    { provide: ManageProjectServiceInterface, useExisting: AdditionalProjectFieldsService },
    provideHttpClient(withInterceptorsFromDi()),
  ],
}).catch((err) => console.error(err));

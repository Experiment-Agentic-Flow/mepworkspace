import { enableProdMode, importProvidersFrom } from '@angular/core';


import { environment } from './environments/environment';
import { AppComponent } from './app/app.component';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import { logrocketDataAccessConfig } from './app/module-configs/logrocket-data-access.config';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { navigationConfig } from './app/module-configs/navigation.config';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { loggerConfig } from './app/module-configs/logger.config';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { TranslocoModule, provideTransloco } from '@ngneat/transloco';
import { TranslocoHttpLoader, getTranslocoConfig } from './app/transloco-root.module';
import { userSettingsConfig } from './app/module-configs/user-settings.config';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { termsConfig } from './app/module-configs/terms.config';
import { featureFlagsConfig } from './app/module-configs/feature-flags.config';
import { applicationSettingsConfig } from './app/module-configs/application-settings.config';
import { mepLicenseConfig } from './app/module-configs/mep-license.config';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { mepAuthenticateDataAccessConfig } from './app/module-configs/mep-authenticate-data-access.config';
import { LoginOrchestrationEffects } from './app/+state/login-orchestration/login-orchestration.effects';
import { EffectsModule } from '@ngrx/effects';
import { reducers, metaReducers } from './app/+state/app.reducer';
import { StoreModule } from '@ngrx/store';
import { hvacStandardsConfig } from './app/module-configs/hvacStandards.config';
import { CommonModule, DatePipe } from '@angular/common';
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { HvacProjectsService, SharedHvacStandardsDataAccessModule } from '@hcworkspace/shared/hvac/standards/data-access';
import { UtilsCommonStateService } from './app/module-services/utils-common-state.service';
import { StateService as UtilsCommonStateServiceInterface, SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { ProjectsStateService } from './app/module-services/project-state.service';
import { StateService as SharedProjectsStateServiceInterface, ManageProjectService as ManageProjectServiceInterface, SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { HvacSettingsStateService } from './app/module-services/hvac-settings-state.service';
import { StateService as SharedHvacSettingsFeatureStateServiceInterface } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { HvacStandardsFeatureStateService } from './app/module-services/hvac-standards-feature-state.service';
import { StateService as SharedHvacStandardsFeatureStateServiceInterface, AdditionalProjectFieldsService } from '@hcworkspace/shared/hvac/standards/feature';
import { profilesConfig } from './app/module-configs/profiles.config';
import { mepEmailConfig } from './app/module-configs/mep-email.config';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import { LoginOrchestrationStateService } from './app/module-services/login-ochestration-state.service';
import { StateService as SharedLoginOrchestrationStateServiceInterface, SharedApplicationLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { projectsConfig } from './app/module-configs/projects.config';
import { ProjectsConfig, ProfilesConfig, ProjectsService, ProjectsEffects } from '@hcworkspace/shared/platform/projects/data-access';
import { gainsightConfig } from './app/module-configs/gainsight.config';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { TermsStateService } from './app/module-services/terms-state.service';
import { StateService as TermsStateServiceInterface, SharedTermsOfServiceDataAccessModule } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { NavigationStateService } from './app/module-services/navigation-state.service';
import { NAVIGATION_STATE_SERVICE, SharedApplicationNavigationFeatureModule } from '@hcworkspace/shared/application/navigation/feature';
import { FeatureFlagsAuthService } from './app/module-services/feature-flags-auth.service';
import { FeatureFlagsApiService } from './app/module-services/feature-flags-api.service';
import { MepFeatureApi, MepFeatureAuthApi, SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { ApplicationSettingsDataAccessStateService } from './app/module-services/application-settings-data-access-state.service';
import { StateService as AppSettingsDataAccessStateServiceInterface, SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettingsStateService } from './app/module-services/application-settings-state.service';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
import { HttpInterceptService, MepAuthenticateEffects, SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { HTTP_INTERCEPTORS, withInterceptorsFromDi, provideHttpClient, HttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { routes } from './app/routes';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

if (environment.production) {
    enableProdMode();
}

bootstrapApplication(AppComponent, {
    providers: [RedirectGuard,
        DatePipe,
        importProvidersFrom(
            BrowserModule, BrowserAnimationsModule, CommonModule, SharedHvacStandardsDataAccessModule.forRoot(hvacStandardsConfig), RouterModule.forRoot(routes, {}), StoreModule.forRoot(reducers, {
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
            !environment.production ? StoreDevtoolsModule.instrument() : [],
            SharedMepLicenseFeatureModule,
            SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
            SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
            SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
            SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
            SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
            TranslocoModule,
            TranslocoLocaleModule,
            SharedLegacyLoggerModule.forRoot(loggerConfig),
            SharedApplicationLoginOrchestrationDataAccessModule,
            SharedLegacyUiModule,
            SharedUserInterfaceMepNavigationBreadcrumbsModule,
            SharedApplicationNavigationFeatureModule,
            SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
            SharedGainsightDataAccessModule,
            SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
            SharedLegacyUtilsCommonModule,
            SharedPlatformProjectsModelModule,
            SharedPlatformProjectsFeatureModule
        ),
        provideTransloco({
            config: getTranslocoConfig(),
            loader: TranslocoHttpLoader
          }),
        provideTranslocoLocale(),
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
        { provide: ProjectsService, useExisting: HvacProjectsService },
        { provide: ManageProjectServiceInterface, useExisting: AdditionalProjectFieldsService },
        provideHttpClient(withInterceptorsFromDi()),
    ]
}).catch((err) => console.error(err));

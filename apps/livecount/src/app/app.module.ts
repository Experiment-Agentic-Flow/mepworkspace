import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { computed, inject, NgModule, signal } from '@angular/core';
import {
  ConnectViewerFeatureModule,
  ConnectViewerStateService as ConnectViewerFeatureStateServiceInterface,
} from '@hcworkspace/livecount/connect-viewer/feature';
import { LivecountJobsDataAccessModule } from '@hcworkspace/livecount/jobs/data-access';
import {
  StateService as JobsFeatureStateServiceInterface,
  LivecountJobsFeatureModule,
} from '@hcworkspace/livecount/jobs/feature';
import { LivecountMepGridViewsDataAccessModule } from '@hcworkspace/livecount/mep-grid-views/data-access';
import {
  LivecountMepGridViewsFeatureModule,
  StateService as LivecountMepGridViewsFeatureStateServiceInterface,
} from '@hcworkspace/livecount/mep-grid-views/feature';
import { LiveCountMessageDataAccessModule, LiveCountMessageFacade } from '@hcworkspace/livecount/message/data-access';
import { LivecountModelsDataAccessModule } from '@hcworkspace/livecount/models/data-access';
import {
  LivecountModelsFeatureModule,
  StateService as ModelsFeatureStateServiceInterface,
} from '@hcworkspace/livecount/models/feature';
import { LivecountProjectsDataAccessModule } from '@hcworkspace/livecount/projects/data-access';
import { LivecountProjectsFeatureModule } from '@hcworkspace/livecount/projects/feature';
import { StateService as QuantityTakeoffDataAccessStateServiceInterface } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  QuantityTakeoffFeatureModule,
  StateService as QuantityTakeoffFeatureStateServiceInterface,
} from '@hcworkspace/livecount/quantity-takeoff/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedMepChatBotDataAccessModule } from '@hcworkspace/shared-platform-mep-chat-bot-data-access';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { SharedApplicationGuardDataAccessModule } from '@hcworkspace/shared/application/guard/data-access';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { provideUserProfileConfig, UserProfileConfig } from '@hcworkspace/shared/user-profile/api';
import { ConnectionInterruptedComponent } from '@hcworkspace/shared/application/network/feature';
import { CONTENT_LIST_ITEM_RESOLVER } from '@hcworkspace/shared/content/list-management/model';
import { SharedLayersDataAccessModule } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StateService as SharedStylesFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import {
  SharedAnnotationsDataAccessModule,
  StateService as SharedAnnotationsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/annotations/data-access';
import { SharedEstimatingDrawingCompareDataAccessModule } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { StateService as SharedAnnotationsStateServiceInterface } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingAttachmentsFeatureModule } from '@hcworkspace/shared/estimating/attachments/feature';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedScalesDataAccessModule } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { StateService as SharedScalesStateServiceInterface } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import {
  SharedViewsDataAccessModule,
  ViewsStateService as ViewsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { SharedDrawingsDataAccessModule } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  DrawingsNavigationService,
  provideSchedulesListDeletionHandler,
  SharedDrawingsFeatureModule,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import { provideSharedGraphicalTakeoffConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { provideIndustriesConfig } from '@hcworkspace/shared/estimating/industries/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { provideMeasurementsConfig } from '@hcworkspace/shared/estimating/measurements/api';
import { SharedSchedulesDataAccessModule } from '@hcworkspace/shared/estimating/schedules/data-access';
import { provideUserCompanySettingsConfig } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { SharedUserCompanySettingsDataAccessModule } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { StateService as UtilsCommonStateServiceInterface } from '@hcworkspace/shared/legacy/utils-common';
import { SharedPlatformApplicationSettingsGroupDataAccessModule } from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { AptrinsicService, SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { StateService as ProjectSharedFeatureStateServiceInterface } from '@hcworkspace/shared/platform/projects/feature';
import { SharedTermsOfServiceDataAccessModule } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_APPLICATION_ID, ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { LOGGER_CONFIG } from '@hcworkspace/shared/utilities/logger';
import { provideTransloco, TranslocoModule } from '@jsverse/transloco';
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { HotkeyModule } from 'angular2-hotkeys';
import LogRocket from 'logrocket';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import * as env from '../environments/environment';
import { metaReducers } from './+state/app.reducer';
import { LoginEffects } from './+state/login/login.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { AppEndpointModule } from './app-endpoint.module';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { drawingCompareServiceConfig } from './module-configs/drawing-compare-service.configrvice.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { attachmentsConfig } from './module-configs/attachments.config';
import { connectViewerConfig } from './module-configs/connect-viewer.config';
import { estimatesConfig } from './module-configs/estimates.config';
import { layersConfig } from './module-configs/layers.config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { mepChatBotDataAccessConfig } from './module-configs/mep-chat-bot-data-access.config';
import { mepEmailConfig } from './module-configs/mep-email.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { mepLccAuthenticateDataAccessConfig } from './module-configs/mep-lcc-authenticate-data-access.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { models3DConfig } from './module-configs/models-data-access.config';
import { navigationConfig } from './module-configs/navigation.config';
import { projectsConfig } from './module-configs/projects.config';
import { scalesConfig } from './module-configs/scales.config';
import { sharedEstimatingDrawingsConfigFactory } from './module-configs/shared-estimating-drawings.config';
import { getTranslocoConfig, translocoLoader } from './module-configs/transloco.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { ConnectViewerFeatureStateService } from './module-services/connect-viewer-feature-state.service';
import { LivecountConnectLicenseService } from './module-services/livecount-connect-license.service';
import { LivecountJobsFeatureStateService } from './module-services/livecount-jobs-feature-state.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { MepGridViewsFeatureStateService } from './module-services/mep-grid-views-feature-state.service';
import { ModelsFeatureStateService } from './module-services/models-feature-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { QuantityTakeoffDataAccessStateService } from './module-services/quantity-takeoff-data-access-state.service';
import { QuantityTakeoffFeatureStateService } from './module-services/quantity-takeoff-feature-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './module-services/shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-feature-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { ProjectsSharedFeatureStateService } from './module-services/shared-projects-state.service';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { SharedStylesFeatureStateService } from './module-services/shared-styles-feature-state.service';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { NavigationService } from './services/navigation.service';
import { SetJobErrorComponent } from './set-job-error/set-job-error.component';
import { SetJobComponent } from './set-job/set-job.component';
import { TranslocoHttpLoader } from './transloco.loader';

@NgModule({
  declarations: [AppComponent, SetJobComponent, SetJobErrorComponent],
  imports: [
    AppEndpointModule,
    CommonModule,
    NgSelectModule,
    HttpClientModule,
    StoreModule.forRoot(
      {},
      {
        metaReducers,
        runtimeChecks: {
          strictStateImmutability: env.environment.type === 'dev',
          strictActionImmutability: false,
          strictStateSerializability: false,
          strictActionSerializability: false,
        },
      }
    ),
    SharedApplicationGuardDataAccessModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepLccAuthenticateDataAccessConfig),
    LivecountJobsFeatureModule,
    SharedDrawingsFeatureModule,
    FeatureToggleModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedMepLicenseFeatureModule,
    SharedDrawingsDataAccessModule,
    SharedUserCompanySettingsDataAccessModule,
    SharedAnnotationsDataAccessModule,
    SharedEstimatingDrawingCompareDataAccessModule.forRoot(drawingCompareServiceConfig),
    SharedAutocountDataAccessModule,
    LivecountJobsDataAccessModule,
    HotkeyModule.forRoot(),
    SharedPlatformGainsightUtilModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig),
    SharedTermsOfServiceDataAccessModule,
    TranslocoModule,
    AppRoutingModule,
    // intercept routes in store
    StoreRouterConnectingModule.forRoot(),
    // initilize DevTools -> Redux
    ...(env.environment.production ? [] : [StoreDevtoolsModule.instrument({ connectInZone: true })]),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    SharedLegacyUiModule,
    SharedViewsDataAccessModule.forRoot(viewsConfig),
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedApplicationLoginOrchestrationDataAccessModule,
    LiveCountMessageDataAccessModule,
    LivecountProjectsFeatureModule,
    LivecountProjectsDataAccessModule,
    MultiWindowModule.forRoot({
      keyPrefix: 'ngxmw_',
      heartbeat: 1000,
      newWindowScan: 5000,
      messageTimeout: 10000,
      windowTimeout: 15000,
      windowSaveStrategy: WindowSaveStrategy.NONE,
    }),
    EffectsModule.forRoot([LoginEffects, OrchestrationEffects, MepAuthenticateEffects]),
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    SharedEstimatingAttachmentsFeatureModule.forRoot(attachmentsConfig),
    LivecountModelsFeatureModule,
    LivecountModelsDataAccessModule.forRoot(models3DConfig),
    SharedUserInterfaceMepSpinnerModule,
    QuantityTakeoffFeatureModule,
    ConnectViewerFeatureModule.forRoot(connectViewerConfig),
    SharedPlatformApplicationSettingsGroupDataAccessModule,
    LivecountMepGridViewsDataAccessModule,
    LivecountMepGridViewsFeatureModule,
    ConnectionInterruptedComponent,
    SharedSchedulesDataAccessModule,
    SharedMepChatBotDataAccessModule.forRoot(mepChatBotDataAccessConfig),
    SharedMepChatBotFeatureModule,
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
      provide: ENVIRONMENT_APPLICATION_ID,
      useFactory: () => env.environment.applicationId,
    },
    {
      provide: LOGGER_CONFIG,
      useFactory: () => {
        const aptrinsicService = inject(AptrinsicService);

        return {
          error: (message: string, err?: any, extra?: Record<string, string | boolean | number>) => {
            try {
              if (err instanceof Error) {
                err.name = message;
              } else if (err) {
                err = new Error(JSON.stringify(err));
                err.name = message;
              } else {
                err = new Error(message);
              }

              console.error(message, err, extra);

              LogRocket.captureException(err, { extra });
            } catch (e) {
              console.error(e);
            }
          },
          track: (eventName: string, properties: Record<string, any>) => {
            LogRocket.track(eventName, properties);
            aptrinsicService.aptrinsicTrack(eventName, properties);
          },
        };
      },
    },
    {
      provide: MepEmailConfig,
      useValue: mepEmailConfig,
    },
    translocoLoader,
    { provide: Window, useFactory: () => window },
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
    provideIndustriesConfig(() => {
      return {
        industries: [
          Industry.Electrical,
          Industry.Mechanical,
          Industry.ICT,
          Industry.SheetMetal,
          Industry.SpecialtyConstruction,
          Industry.GeneralConstruction,
        ],
      };
    }),
    provideMeasurementsConfig(() => {
      const featureFlagsApi = inject(FeatureFlagsApi);
      const inAppSummaryFlag = featureFlagsApi.getFlagStatus('LC_InAppMeasurementSummary');
      const quantityTakeoffFlag = featureFlagsApi.getFlagStatus('LC_3dQuantityTakeoff');
      return {
        feature_inAppSummary: computed(() => inAppSummaryFlag() && !quantityTakeoffFlag()),
      };
    }),
    provideSharedGraphicalTakeoffConfig(() => {
      const featureFlagsApi = inject(FeatureFlagsApi);
      const licenseApi = inject(LicenseApi);

      const forceEnableAiFeatures = computed(() => ['BS-SB-LCCP'].includes(licenseApi.productSku()));

      const disableAiFeatures = computed(() =>
        ['SUB-ACEEST-D', 'SUB-TC1ACEEST-D', 'SUB-ACEEST-MIG-D', 'SUB-ACEST-EDU', 'BN-TRM-TC1EST-ACE'].includes(
          licenseApi.productSku()
        )
      );

      const feature_ai = (flagName: string) => {
        const ff = featureFlagsApi.getFlagStatus(flagName);
        return computed(() => (forceEnableAiFeatures() ? true : !disableAiFeatures() && ff()));
      };

      return {
        feature_addersElevation: signal(true),
        feature_areaTool: signal(true),
        feature_debugPanel: featureFlagsApi.getFlagStatus('LC_DebugTools'),
        feature_mergeSplit: signal(true),
        feature_multiPage: signal(true),
        feature_touch: featureFlagsApi.getFlagStatus('TruEst_LC_TouchScreenSupport'),
        feature_ai_takeoff_receptacles: (() => {
          const ff = featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoffReceptacles');
          return computed(() => forceEnableAiFeatures() || ff());
        })(),
        feature_ai_takeoff_all: feature_ai('TruEst_LC_2DCanvas_AutomateTakeoffAll'),
        feature_ai_scales: feature_ai('TruEst_LC_2DCanvas_AutomateTakeoffScales'),
        feature_ai_symbol_library: computed(
          () =>
            !disableAiFeatures() &&
            featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoffCompanyAILibrary')()
        ),
        feature_ai_rename: feature_ai('TruEst_LC_2DCanvas_ExtractDrawingTitleBlockInfo'),
        feature_autoBranching: feature_ai('TruEst_LC_2DCanvas_AutoBranching'),
        feature_ai_takeoff_schedules: feature_ai('TruEst_LC_2DCanvas_AutomateTakeoffSchedules'),
      };
    }),
    provideUserCompanySettingsConfig(() => {
      return {
        feature_companyDetails: signal(false),
      };
    }),
    provideUserProfileConfig((): UserProfileConfig => {
      const authenticateApi = inject(AuthenticateApi);
      return {
        canSignOut: authenticateApi.hasIdToken,
        isNewUserProfileEnabled: authenticateApi.hasIdToken,
        networkUrl: signal('https://networkcommunity.trimble.com/livecount-608'),
      };
    }),
    provideSchedulesListDeletionHandler(),
    { provide: CONTENT_LIST_ITEM_RESOLVER, useValue: {} },
    { provide: JobsFeatureStateServiceInterface, useExisting: LivecountJobsFeatureStateService },
    { provide: DrawingsNavigationService, useExisting: NavigationService },
    { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: SharedAutocountFeatureStateServiceInterface, useExisting: SharedAutocountFeatureStateService },
    { provide: SharedAnnotationsDataAccessStateServiceInterface, useExisting: SharedAnnotationsDataAccessStateService },
    {
      provide: SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffDataAccessStateService,
    },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
    { provide: SharedStylesFeatureStateServiceInterface, useExisting: SharedStylesFeatureStateService },
    { provide: SharedScalesStateServiceInterface, useExisting: SharedScalesStateService },
    { provide: NAVIGATION_STATE_SERVICE, useExisting: NavigationStateService },
    { provide: EstimatesConfig, useValue: estimatesConfig },
    {
      provide: SHARED_ESTIMATING_DRAWINGS_CONFIG,
      useFactory: (livecountConnectLicenseService: LivecountConnectLicenseService) =>
        sharedEstimatingDrawingsConfigFactory(livecountConnectLicenseService),
      deps: [LivecountConnectLicenseService],
    },
    { provide: ProjectsConfig, useValue: projectsConfig },
    {
      provide: ViewsDataAccessStateServiceInterface,
      useExisting: ViewsDataAccessStateService,
    },
    LiveCountMessageFacade,
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    {
      provide: SharedGraphicalTakeoffFeatureStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffFeatureStateService,
    },
    {
      provide: ProjectSharedFeatureStateServiceInterface,
      useExisting: ProjectsSharedFeatureStateService,
    },
    {
      provide: ModelsFeatureStateServiceInterface,
      useExisting: ModelsFeatureStateService,
    },
    LivecountConnectLicenseService,
    { provide: QuantityTakeoffDataAccessStateServiceInterface, useExisting: QuantityTakeoffDataAccessStateService },
    { provide: QuantityTakeoffFeatureStateServiceInterface, useExisting: QuantityTakeoffFeatureStateService },
    { provide: ConnectViewerFeatureStateServiceInterface, useExisting: ConnectViewerFeatureStateService },
    { provide: LivecountMepGridViewsFeatureStateServiceInterface, useExisting: MepGridViewsFeatureStateService },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

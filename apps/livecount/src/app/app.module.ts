import { CommonModule } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import {
  HcuiEstimatesFeatureModule,
  StateService as EstimatesStateServiceInterface,
} from '@hcworkspace/hcui/estimates/feature';
import { StateService as GraphicalTakeoffStateServiceInterface } from '@hcworkspace/livecount/graphical-takeoff/feature';
import { LivecountJobsDataAccessModule } from '@hcworkspace/livecount/jobs/data-access';
import { StateService as JobsFeatureStateServiceInterface } from '@hcworkspace/livecount/jobs/feature';
import { LivecountProjectsFeatureModule } from '@hcworkspace/livecount/projects/feature';
import {
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  SharedApplicationSettingsDataAccessModule,
  StateService as AppSettingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/application-settings/data-access';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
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
import { StateService as SharedCanvasFrameworkFeatureStateServiceInterface } from '@hcworkspace/shared/canvas-framework/feature';
import {
  LayersStateService as layersStateServiceInterface,
  SharedLayersDataAccessModule,
} from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SharedStylesDataAccessModule } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { StateService as SharedStylesFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import {
  SharedAnnotationsDataAccessModule,
  StateService as SharedAnnonationsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService as SharedAnnotationsStateServiceInterface } from '@hcworkspace/shared/estimating/annotations/feature';
import {
  SharedEstimatingAttachmentsFeatureModule,
  StateService as AttachmentsStateServiceInterface,
} from '@hcworkspace/shared/estimating/attachments/feature';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/autocount/feature';
import { StateService as SharedQuickcountFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/automate-takeoff/feature';
import { SharedScalesDataAccessModule } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { StateService as SharedScalesStateServiceInterface } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import {
  SharedViewsDataAccessModule,
  ViewsStateService as ViewsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawing-views/data-access';
import {
  SharedDrawingsDataAccessModule,
  StateService as DrawingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  DrawingsNavigationService,
  SharedDrawingsFeatureModule,
  StateService as SharedDrawingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import { StateService as SharedGraphicalTakeoffSettingsStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-feature';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { StateService as UtilsCommonStateServiceInterface } from '@hcworkspace/shared/legacy/utils-common';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsConfig, ProfilesConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { StateService as ProjectSharedFeatureStateServiceInterface } from '@hcworkspace/shared/platform/projects/feature';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoConfig, TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { HotkeyModule } from 'angular2-hotkeys';
import { SignalREffects } from 'ngrx-signalr';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import * as env from '../environments/environment';
import { metaReducers } from './+state/app.reducer';
import { LoginEffects } from './+state/login/login.effects';
import { NotificationEffects } from './+state/notifications/notifications.effects';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { notificationReducer } from './+state/notifications/notifications.reducer';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { OrchestrationFacade } from './+state/orchestration.facade';
import * as fromOrchestration from './+state/orchestration.reducer';
import { ApierrorComponent } from './apierror/apierror.component';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { annotationsConfig } from './module-configs/annotations.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { attachmentsConfig } from './module-configs/attachments.config';
import { drawingsConfig } from './module-configs/drawings-data-access-config';
import { estimatesConfig } from './module-configs/estimates.config';
import { gainsightConfig } from './module-configs/gainsight.config';
import { jobsConfig } from './module-configs/jobs.config';
import { layersConfig } from './module-configs/layers.config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { mepLccAuthenticateDataAccessConfig } from './module-configs/mep-lcc-authenticate-data-access.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { patternConfig } from './module-configs/pattern.config';
import { projectsConfig } from './module-configs/projects.config';
import { profilesConfig } from './module-configs/profiles.config';
import { scalesConfig } from './module-configs/scales.config';
import { stylesConfig } from './module-configs/styles.config';
import { symbolPointsConfig } from './module-configs/symbolPoints.config';
import { termsConfig } from './module-configs/terms.config';
import { defaultsTranslocoConfig, translocoLoader } from './module-configs/transloco.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import { ApplicationSettingsApiService } from './module-services/application-settings-state.service';
import { AttachmentsStateService } from './module-services/attachments-state.service';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { EstimatesStateService } from './module-services/estimates-state.service';
import { LayersStateApiService } from './module-services/layers-state.service';
import { LiveCountGraphicalTakeoffStateService } from './module-services/livecount-graphical-takeoff-state.service';
import { LivecountJobsFeatureStateService } from './module-services/livecount-jobs-feature-state.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { MepFeatureApiService } from './module-services/mep-feature-api.service';
import { MepFeatureAuthService } from './module-services/mep-feature-auth.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { SharedCanvasFrameworkFeatureStateService } from './module-services/shared-canvas-framework-feature-state.service';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './module-services/shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-feature-state.service';
import { LivecountConnectLicenseService } from './module-services/livecount-connect-license.service';
import { SharedGraphicalTakeoffSettingsStateService } from './module-services/shared-graphical-takeoff-settings-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { ProjectsSharedFeatureStateService } from './module-services/shared-projects-state.service';
import { SharedQuickcountFeatureStateService } from './module-services/shared-quickcount-feature-state.service';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { SharedStylesFeatureStateService } from './module-services/shared-styles-feature-state.service';
import { TermsStateService } from './module-services/terms-state.service';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { estimateTranslations } from './override-translations/estimates/estimate-translations';
import { JobsGuard } from './services/guards/jobs.guard';
import { HttpInterceptService } from './services/httpintercept.service';
import { NavigationService } from './services/navigation.service';
import { SetJobComponent } from './set-job/set-job.component';
import {
  LivecountModelsFeatureModule,
  StateService as ModelsFeatureStateServiceInterface,
} from '@hcworkspace/livecount/models/feature';
import { LivecountModelsDataAccessModule } from '@hcworkspace/livecount/models/data-access';
import { ModelsFeatureStateService } from './module-services/models-feature-state.service';
import { StateService as AutoRenameFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { AutoRenameFeatureStateService } from './module-services/auto-rename-feature-state.service';
import { SharedEstimatingAutoRenameDataAccessModule } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { autoRenameConfig } from './module-configs/auto-rename-data-access.config';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { models3DConfig } from './module-configs/models-data-access.config';
import {
  QuantityTakeoffDataAccessModule,
  StateService as QuantityTakeoffDataAccessStateServiceInterface,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  QuantityTakeoffFeatureModule,
  StateService as QuantityTakeoffFeatureStateServiceInterface,
} from '@hcworkspace/livecount/quantity-takeoff/feature';
import { quantityTakeoffConfig } from './module-configs/quantity-takeoff.config';
import { QuantityTakeoffDataAccessStateService } from './module-services/quantity-takeoff-data-access-state.service';
import { QuantityTakeoffFeatureStateService } from './module-services/quantity-takeoff-feature-state.service';
import {
  ConnectViewerFeatureModule,
  ConnectViewerStateService as ConnectViewerFeatureStateServiceInterface,
} from '@hcworkspace/livecount/connect-viewer/feature';
import { ConnectViewerFeatureStateService } from './module-services/connect-viewer-feature-state.service';
import { connectViewerConfig } from './module-configs/connect-viewer.config';
import { LivecountMepGridViewsDataAccessModule } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { LivecountMepGridViewsFeatureModule, StateService as LivecountMepGridViewsFeatureStateServiceInterface } from '@hcworkspace/livecount/mep-grid-views/feature';
import { MepGridViewsFeatureStateService } from './module-services/mep-grid-views-feature-state.service';
import { SharedPlatformApplicationSettingsGroupDataAccessModule } from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { applicationSettingsGroupConfig } from './module-configs/application-settings-group-data-access.config';

@NgModule({
  declarations: [AppComponent, SetJobComponent, ApierrorComponent],
  imports: [
    CommonModule,
    NgSelectModule,
    HttpClientModule,
    StoreModule.forRoot(notificationReducer, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: env.environment.envType === 'dev',
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    SharedApplicationGuardDataAccessModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepLccAuthenticateDataAccessConfig),
    HcuiEstimatesFeatureModule.overrideTranslations(estimateTranslations),
    SharedDrawingsFeatureModule,
    FeatureToggleModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedMepLicenseFeatureModule,
    SharedDrawingsDataAccessModule.forRoot(drawingsConfig),
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
    SharedAutocountDataAccessModule.forRoot(patternConfig),
    LivecountJobsDataAccessModule.forRoot(jobsConfig),
    HotkeyModule.forRoot(),
    HcuiEstimatesDataAccessModule, // will need to use the shared data-access module once the feature part is shared as well
    SharedGainsightDataAccessModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig), //TODO: add config
    SharedLegacyLoggerModule.forRoot({} as any), //TODO: add config
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    TranslocoModule,
    AppRoutingModule,
    // intercept routes in store
    StoreRouterConnectingModule.forRoot(),
    // initilize DevTools -> Redux
    //!env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    SharedStylesDataAccessModule.forRoot(stylesConfig),
    SharedSymbolPointsDataAccessModule.forRoot(symbolPointsConfig),
    SharedLegacyUiModule,
    SharedViewsDataAccessModule.forRoot(viewsConfig),
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedApplicationLoginOrchestrationDataAccessModule,
    LivecountProjectsFeatureModule,
    MultiWindowModule.forRoot({
      keyPrefix: 'ngxmw_',
      heartbeat: 1000,
      newWindowScan: 5000,
      messageTimeout: 10000,
      windowTimeout: 15000,
      windowSaveStrategy: WindowSaveStrategy.NONE,
    }),
    StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
    EffectsModule.forRoot([
      LoginEffects,
      SignalREffects,
      NotificationEffects,
      OrchestrationEffects,
      MepAuthenticateEffects,
    ]),
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    SharedEstimatingAttachmentsFeatureModule.forRoot(attachmentsConfig),
    LivecountModelsFeatureModule,
    LivecountModelsDataAccessModule.forRoot(models3DConfig),
    SharedEstimatingAutoRenameDataAccessModule.forRoot(autoRenameConfig),
    SharedUserInterfaceMepSpinnerModule,
    QuantityTakeoffDataAccessModule.forRoot(quantityTakeoffConfig),
    QuantityTakeoffFeatureModule,
    ConnectViewerFeatureModule.forRoot(connectViewerConfig),  
    SharedPlatformApplicationSettingsGroupDataAccessModule.forRoot(applicationSettingsGroupConfig),
    LivecountMepGridViewsDataAccessModule,
    LivecountMepGridViewsFeatureModule,
  ],
  providers: [
    JobsGuard,
    translocoLoader,
    { provide: Window, useFactory: () => window },
    {
      provide: TRANSLOCO_CONFIG,
      useValue: defaultsTranslocoConfig as TranslocoConfig,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    { provide: EstimatesStateServiceInterface, useExisting: EstimatesStateService },
    { provide: GraphicalTakeoffStateServiceInterface, useExisting: LiveCountGraphicalTakeoffStateService },
    { provide: JobsFeatureStateServiceInterface, useExisting: LivecountJobsFeatureStateService },
    { provide: DrawingsDataAccessStateServiceInterface, useExisting: DrawingsDataAccessStateService },
    { provide: DrawingsNavigationService, useExisting: NavigationService },
    { provide: SharedDrawingsDataAccessStateServiceInterface, useExisting: SharedDrawingsStateService },
    { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: SharedAutocountFeatureStateServiceInterface, useExisting: SharedAutocountFeatureStateService },
    { provide: SharedQuickcountFeatureStateServiceInterface, useExisting: SharedQuickcountFeatureStateService },
    { provide: SharedAnnonationsDataAccessStateServiceInterface, useExisting: SharedAnnotationsDataAccessStateService },
    { provide: AttachmentsStateServiceInterface, useExisting: AttachmentsStateService },
    {
      provide: SharedCanvasFrameworkFeatureStateServiceInterface,
      useExisting: SharedCanvasFrameworkFeatureStateService,
    },
    {
      provide: SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffDataAccessStateService,
    },
    { provide: MepFeatureApi, useExisting: MepFeatureApiService },
    { provide: MepFeatureAuthApi, useExisting: MepFeatureAuthService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    {
      provide: SharedGraphicalTakeoffSettingsStateServiceInterface,
      useExisting: SharedGraphicalTakeoffSettingsStateService,
    },
    { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
    { provide: SharedStylesFeatureStateServiceInterface, useExisting: SharedStylesFeatureStateService },
    { provide: layersStateServiceInterface, useExisting: LayersStateApiService },
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsApiService },
    { provide: AppSettingsDataAccessStateServiceInterface, useExisting: ApplicationSettingsDataAccessStateService },
    { provide: SharedScalesStateServiceInterface, useExisting: SharedScalesStateService },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    {
      provide: EstimatesConfig,
      useValue: estimatesConfig,
    },
    {
      provide: ProjectsConfig,
      useValue: projectsConfig,
    },
    {
      provide: ProfilesConfig,
      useValue: profilesConfig,
    },
    {
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    {
      provide: ViewsDataAccessStateServiceInterface,
      useExisting: ViewsDataAccessStateService,
    },
    NotificationsFacade,
    OrchestrationFacade,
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
    { provide: AutoRenameFeatureStateServiceInterface, useExisting: AutoRenameFeatureStateService },
	{ provide: QuantityTakeoffDataAccessStateServiceInterface, useExisting: QuantityTakeoffDataAccessStateService },
    { provide: QuantityTakeoffFeatureStateServiceInterface, useExisting: QuantityTakeoffFeatureStateService },
    { provide: ConnectViewerFeatureStateServiceInterface, useExisting: ConnectViewerFeatureStateService },
    { provide: LivecountMepGridViewsFeatureStateServiceInterface, useExisting: MepGridViewsFeatureStateService },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

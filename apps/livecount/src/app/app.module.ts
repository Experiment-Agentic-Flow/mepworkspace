import { EstimatesConfig } from '@hcworkspace/shared/estimates/data-access';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { TranslocoConfig, TranslocoModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';

import { mepLccAuthenticateDataAccessConfig } from './module-configs/mep-lcc-authenticate-data-access.config';
import { translocoLoader, defaultsTranslocoConfig } from './module-configs/transloco.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { estimatesConfig } from './module-configs/estimates.config';
import { drawingsConfig } from './module-configs/drawings-data-access-config';

import { EstimatesStateService } from './module-services/estimates-state.service';
import { LiveCountGraphicalTakeoffStateService } from './module-services/livecount-graphical-takeoff-state.service';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { NavigationService } from './services/navigation.service';

import {
  SharedFeatureFlagsDataAccessModule,
  MepFeatureApi,
  MepFeatureAuthApi,
} from '@hcworkspace/shared/feature-flags/data-access';
import { LoggerModule } from '@hcworkspace/logger';
import { HttpInterceptService } from './services/httpintercept.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { SignalREffects } from 'ngrx-signalr';

import { metaReducers } from './+state/app.reducer';
import { notificationReducer } from './+state/notifications/notifications.reducer';
import * as env from '../environments/environment';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { LoginEffects } from './+state/login/login.effects';
import { NotificationEffects } from './+state/notifications/notifications.effects';
import { NavHeaderComponent } from './nav-header/nav-header.component';
import { CurentUserComponent } from './curent-user/curent-user.component';

// TODO: these libraries shared with hcui are not in a shared scope
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared/mep-authenticate/data-access';
import { SharedMepLicenseV3DataAccessModule } from '@hcworkspace/shared/mep-license-v3/data-access';
import { SharedMepLicenseV3FeatureModule } from '@hcworkspace/shared/mep-license-v3/feature';
import { HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';
import { SharedDrawingsDataAccessModule } from '@hcworkspace/shared/drawings/data-access';
import { StateService as EstimatesStateServiceInterface } from '@hcworkspace/hcui/estimates/feature';
import { StateService as GraphicalTakeoffStateServiceInterface } from '@hcworkspace/livecount/graphical-takeoff/feature';
import { StateService as GraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/livecount/graphical-takeoff/data-access';
import { StateService as DrawingsDataAccessStateServiceInterface } from '@hcworkspace/shared/drawings/data-access';
import {
  DrawingsNavigationService,
  SharedDrawingsFeatureModule,
  StateService as SharedDrawingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/drawings/feature';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/autocount/feature';
import { StateService as SharedAnnotationsStateServiceInterface } from '@hcworkspace/shared/annotations/feature';
import { StateService as SharedAnnonationsDataAccessStateServiceInterface } from '@hcworkspace/shared/annotations/data-access';
import { SharedAnnotationsDataAccessModule } from '@hcworkspace/shared/annotations/data-access';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/autocount/data-access';
import { annotationsConfig } from './module-configs/annotations.config';
import { autocountConfig } from './module-configs/autocount.config';
import { StateService as SharedCanvasFrameworkFeatureStateServiceInterface } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedCanvasFrameworkFeatureStateService } from './module-services/shared-canvas-framework-feature-state.service';
import { StateService as SharedCanvasFrameworkUtilStateServiceInterface } from '@hcworkspace/shared/canvas-framework/util';
import { SharedCanvasFrameworkUtilStateService } from './module-services/shared-canvas-framework-util-state.service';
import { HotkeyModule } from 'angular2-hotkeys';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { MepFeatureApiService } from './module-services/mep-feature-api.service';
import { MepFeatureAuthService } from './module-services/mep-feature-auth.service';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import { StateService as UtilsCommonStateServiceInterface } from '@hcworkspace/utils-common';
import { SharedUserSettingsStateService } from './module-services/shared-user-settings-state.service';
import { StateService as SharedUserSettingsStateServiceInterface } from '@hcworkspace/shared/user-settings/feature';
import { SharedUserSettingsDataAccessStateService } from './module-services/shared-user-settings-data-access-state.service';
import { StateService as SharedUserSettingsDataAccessStateServiceInterface } from '@hcworkspace/shared/user-settings/data-access';
import { ApplicationSettingsModule } from '@hcworkspace/application-settings';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/layers/feature';
import { ApplicationSettingsApiService } from './module-services/application-settings-state.service';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { AppSettingsStateService as AppSettingsStateServiceInterface } from '@hcworkspace/application-settings';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/user-settings/data-access';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { SharedScalesDataAccessModule } from '@hcworkspace/shared/scales/data-access';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/symbol-points/data-access';
import { symbolPointsConfig } from './module-configs/symbolPoints.config';
import { scalesConfig } from './module-configs/scales.config';
import { stylesConfig } from './module-configs/styles.config';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { StateService as SharedScalesStateServiceInterface } from '@hcworkspace/shared/scales/feature';
import { SharedStylesDataAccessModule } from '@hcworkspace/shared/styles/data-access';
import {
  LayersStateService as layersStateServiceInterface,
  SharedLayersDataAccessModule,
} from '@hcworkspace/shared/layers/data-access';
import { LayersStateApiService } from './module-services/layers-state.service';
import { layersConfig } from './module-configs/layers.config';
import { HcuiEstimatesConfig, HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import { JobsGuard } from './services/guards/jobs.guard';
import {
  NAVIGATION_STATE_SERVICE,
  SharedNavigationFeatureModule,
  StateService as NavigationStateServiceInterface,
} from '@hcworkspace/shared/navigation/feature';
import { SharedNavigationDataAccessModule } from '@hcworkspace/shared/navigation/data-access';
import { navigationConfig } from './module-configs/navigation.config';
import { NavigationStateService } from './module-services/navigation-state.service';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { OrchestrationFacade } from './+state/orchestration.facade';
import * as fromOrchestration from './+state/orchestration.reducer';
import { SharedLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/login-orchestration/data-access';
import { estimateTranslations } from './override-translations/estimates/estimate-translations';
import { gainsightConfig } from './module-configs/gainsight.config';
import { ApierrorComponent } from './apierror/apierror.component';
import { SharedTermsOfServiceDataAccessModule, StateService as TermsStateServiceInterface } from '@hcworkspace/shared/terms-of-service/data-access';
import { TermsStateService } from './module-services/terms-state.service';
import { termsConfig } from './module-configs/terms.config';
import { LivecountGraphicalTakeoffDataAccessModule } from '@hcworkspace/livecount/graphical-takeoff/data-access';
import { LiveCountGraphicalTakeoffDataAccessStateService } from './module-services/graphical-takeoff-data-access-state.service';

@NgModule({
  declarations: [AppComponent, NavHeaderComponent, CurentUserComponent, ApierrorComponent],
  imports: [
    CommonModule,
    NgSelectModule,
    HttpClientModule,
    StoreModule.forRoot(notificationReducer, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([DataPersistence, LoginEffects, SignalREffects, NotificationEffects, OrchestrationEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepLccAuthenticateDataAccessConfig),
    HcuiEstimatesFeatureModule.overrideTranslations(estimateTranslations),
    SharedDrawingsFeatureModule,
    FeatureToggleModule,
    SharedMepLicenseV3DataAccessModule.forRoot(mepLicenseConfig),
    SharedMepLicenseV3FeatureModule,
    SharedDrawingsDataAccessModule.forRoot(drawingsConfig),
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
    SharedAutocountDataAccessModule.forRoot(autocountConfig),
    HotkeyModule.forRoot(),
    HcuiEstimatesDataAccessModule, // will need to use the shared data-access module once the feature part is shared as well
    // LivecountGraphicalTakeoffFeatureModule,
    LivecountGraphicalTakeoffDataAccessModule,
    SharedGainsightDataAccessModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig), //TODO: add config
    LoggerModule.forRoot({} as any), //TODO: add config
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    TranslocoModule,
    AppRoutingModule,
    // intercept routes in store
    StoreRouterConnectingModule.forRoot(),
    // initilize DevTools -> Redux
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    ApplicationSettingsModule.forRoot(applicationSettingsConfig),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    SharedStylesDataAccessModule.forRoot(stylesConfig),
    SharedSymbolPointsDataAccessModule.forRoot(symbolPointsConfig),
    SharedUiModule,
    SharedNavigationDataAccessModule.forRoot(navigationConfig),
    SharedNavigationFeatureModule,
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedLoginOrchestrationDataAccessModule,
    StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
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
    { provide: GraphicalTakeoffDataAccessStateServiceInterface, useExisting: LiveCountGraphicalTakeoffDataAccessStateService },
    { provide: DrawingsDataAccessStateServiceInterface, useExisting: DrawingsDataAccessStateService },
    { provide: DrawingsNavigationService, useExisting: NavigationService },
    { provide: SharedDrawingsDataAccessStateServiceInterface, useExisting: SharedDrawingsStateService },
    { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: SharedAutocountFeatureStateServiceInterface, useExisting: SharedAutocountFeatureStateService },
    { provide: SharedAnnonationsDataAccessStateServiceInterface, useExisting: SharedAnnotationsDataAccessStateService },
    {
      provide: SharedCanvasFrameworkFeatureStateServiceInterface,
      useExisting: SharedCanvasFrameworkFeatureStateService,
    },
    {
      provide: SharedCanvasFrameworkUtilStateServiceInterface,
      useExisting: SharedCanvasFrameworkUtilStateService,
    },
    { provide: MepFeatureApi, useExisting: MepFeatureApiService },
    { provide: MepFeatureAuthApi, useExisting: MepFeatureAuthService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: SharedUserSettingsStateServiceInterface, useExisting: SharedUserSettingsStateService },
    { provide: SharedUserSettingsDataAccessStateServiceInterface, useExisting: SharedUserSettingsDataAccessStateService },
    { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
    { provide: layersStateServiceInterface, useExisting: LayersStateApiService },
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsApiService },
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
      provide: HcuiEstimatesConfig,
      useValue: estimatesConfig as HcuiEstimatesConfig,
    },
    {
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
    { provide: TermsStateServiceInterface,
      useExisting: TermsStateService,
    },
    NotificationsFacade,
    OrchestrationFacade,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

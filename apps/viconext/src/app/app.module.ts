import { CommonModule } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import {
  QuantityTakeoffDataAccessModule,
  StateService as QuantityTakeoffDataAccessStateServiceInterface,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  QuantityTakeoffFeatureModule,
  StateService as QuantityTakeoffFeatureStateServiceInterface,
} from '@hcworkspace/livecount/quantity-takeoff/feature';
import {
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import {
  SharedCanvasFrameworkFeatureModule,
  StateService as SharedCanvasFrameworkFeatureStateServiceInterface,
} from '@hcworkspace/shared/canvas-framework/feature';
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
import {
  SharedAnnotationsFeatureModule,
  StateService as SharedAnnotationsStateServiceInterface,
} from '@hcworkspace/shared/estimating/annotations/feature';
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
  StateService as SharedDrawingsStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import * as env from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { annotationsConfig } from './module-configs/annotations.config';
import { drawingsConfig } from './module-configs/drawings-data-access-config';
import { estimatesConfig } from './module-configs/estimates.config';
import { gainsightConfig } from './module-configs/gainsight.config';
import { layersConfig } from './module-configs/layers.config';
import { loggerConfig } from './module-configs/logger.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { navigationConfig } from './module-configs/navigation.config';
import { patternConfig } from './module-configs/pattern.config';
import { quantityTakeoffConfig } from './module-configs/quantity-takeoff.config';
import { scalesConfig } from './module-configs/scales.config';
import { stylesConfig } from './module-configs/styles.config';
import { symbolPointsConfig } from './module-configs/symbolPoints.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { LayersStateApiService } from './module-services/layers-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { QuantityTakeoffDataAccessStateService } from './module-services/quantity-takeoff-data-access-state.service';
import { QuantityTakeoffFeatureStateService } from './module-services/quantity-takeoff-feature-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { SharedCanvasFrameworkFeatureStateService } from './module-services/shared-canvas-framework-feature-state.service';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './module-services/shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-feature-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { SharedQuickcountFeatureStateService } from './module-services/shared-quickcount-feature-state.service';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { SharedStylesFeatureStateService } from './module-services/shared-styles-feature-state.service';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { HttpInterceptService } from './services/httpintercept.service';
import { NavigationService } from './services/navigation.service';
import { TranslocoRootModule } from './transloco-root.module';
import { StateService as AutoRenameFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { AutoRenameFeatureStateService } from './module-services/auto-rename-feature-state.service';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { LivecountMepGridViewsDataAccessModule } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { LivecountMepGridViewsFeatureModule, StateService as LivecountMepGridViewsFeatureStateServiceInterface } from '@hcworkspace/livecount/mep-grid-views/feature';
import { VicoNextMepGridViewsFeatureStateService } from './module-services/viconext-mep-grid-views-feature-state.service';
import { SharedPlatformApplicationSettingsGroupsDataAccessModule } from '@hcworkspace/shared/platform/application-settings-groups/data-access';
import { applicationSettingsGroupsConfig } from './module-configs/application-settings-groups-data-access.config';
@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    HttpClientModule,
    SharedApplicationNavigationFeatureModule,
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: env.environment.type === 'dev',
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
    // intercept routes in store
    StoreRouterConnectingModule.forRoot(),
    // initilize DevTools -> Redux
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    QuantityTakeoffDataAccessModule.forRoot(quantityTakeoffConfig),
    QuantityTakeoffFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    TranslocoRootModule,
    SharedGainsightDataAccessModule,
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    SharedDrawingsFeatureModule,
    SharedDrawingsDataAccessModule.forRoot(drawingsConfig),
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
    MultiWindowModule.forRoot({
      keyPrefix: 'ngxmw_',
      heartbeat: 1000,
      newWindowScan: 5000,
      messageTimeout: 10000,
      windowTimeout: 15000,
      windowSaveStrategy: WindowSaveStrategy.NONE,
    }),
    HcuiEstimatesDataAccessModule,
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    SharedSymbolPointsDataAccessModule.forRoot(symbolPointsConfig),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedStylesDataAccessModule.forRoot(stylesConfig),
    SharedViewsDataAccessModule.forRoot(viewsConfig),
    SharedAnnotationsFeatureModule,
    SharedCanvasFrameworkFeatureModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig), //TODO: add config
    SharedLegacyUiModule,
    SharedAutocountDataAccessModule.forRoot(patternConfig),
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedPlatformApplicationSettingsGroupsDataAccessModule.forRoot(applicationSettingsGroupsConfig),
    LivecountMepGridViewsDataAccessModule,
    LivecountMepGridViewsFeatureModule,
  ],
  providers: [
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
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
    { provide: SharedDrawingsDataAccessStateServiceInterface, useExisting: SharedDrawingsStateService },
    { provide: DrawingsDataAccessStateServiceInterface, useExisting: DrawingsDataAccessStateService },
    { provide: SharedDrawingsStateServiceInterface, useExisting: SharedDrawingsStateService },
    { provide: DrawingsNavigationService, useExisting: NavigationService },

    { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: SharedAnnonationsDataAccessStateServiceInterface, useExisting: SharedAnnotationsDataAccessStateService },
    { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
    { provide: SharedScalesStateServiceInterface, useExisting: SharedScalesStateService },

    {
      provide: EstimatesConfig,
      useValue: estimatesConfig,
    },
    { provide: layersStateServiceInterface, useExisting: LayersStateApiService },
    {
      provide: ViewsDataAccessStateServiceInterface,
      useExisting: ViewsDataAccessStateService,
    },
    { provide: SharedAutocountFeatureStateServiceInterface, useExisting: SharedAutocountFeatureStateService },
    {
      provide: SharedCanvasFrameworkFeatureStateServiceInterface,
      useExisting: SharedCanvasFrameworkFeatureStateService,
    },
    {
      provide: SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffDataAccessStateService,
    },
    {
      provide: SharedGraphicalTakeoffFeatureStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffFeatureStateService,
    },
    { provide: SharedStylesFeatureStateServiceInterface, useExisting: SharedStylesFeatureStateService },
    ApplicationSettingsFacade,
    { provide: SharedQuickcountFeatureStateServiceInterface, useExisting: SharedQuickcountFeatureStateService },
    { provide: QuantityTakeoffDataAccessStateServiceInterface, useExisting: QuantityTakeoffDataAccessStateService },
    { provide: QuantityTakeoffFeatureStateServiceInterface, useExisting: QuantityTakeoffFeatureStateService },
    { provide: AutoRenameFeatureStateServiceInterface, useExisting: AutoRenameFeatureStateService },
    { provide: LivecountMepGridViewsFeatureStateServiceInterface, useExisting: VicoNextMepGridViewsFeatureStateService }
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

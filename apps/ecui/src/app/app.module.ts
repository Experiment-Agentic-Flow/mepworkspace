import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
// import { ParentnavComponent } from './parentnav/parentnav.component';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { metaReducers, reducers } from './+state/app.reducer';
import { AppRoutingModule } from './app-routing.module';
// TODO: Location and sharing w/ others
import { StateService as EcuiUiCommonStateServiceInterface, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { TwineLocComponent } from './TwineLocComponent';
import { mepFeatureConfig } from './module-configs/mepFeatureConfig';

//Translation
import { TranslocoModule, TranslocoService, getBrowserCultureLang, provideTransloco } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco.loader';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';

import * as wijmo from '@grapecity/wijmo';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { SharedProjectsDataAccessModule } from '@hcworkspace/ecui/shared/projects/data-access';
import { SharedProjectsFeatureModule } from '@hcworkspace/ecui/shared/projects/feature';
import { SharedUnitsFeatureModule } from '@hcworkspace/ecui/shared/units/feature';
import { SharedWorkBreakdownStructuresDataAccessModule } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { SharedWorkBreakdownStructuresFeatureModule } from 'libs/ecui/shared/work-breakdown-structures/feature/src/lib/shared-work-breakdown-structures-feature.module';
import { environment } from '../environments/environment';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';
import { costLibraryConfig } from './module-configs/cost-library.config';
import { laborEquipDatabasesConfig } from './module-configs/labor-equip-databases.config';
import { mepAuthConfig } from './module-configs/mepAuthConfig';
import { projectConfig } from './module-configs/project.config';
import { unitConfig } from './module-configs/unit.config';
import { workBreakdownStructuresConfig } from './module-configs/workBreakdownStructuresConfig';
//import { laborEquipTradesConfig } from './module-configs/labor-equip-trades.config';
import { SharedCostLibraryDataAccessModule } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  StateService as EcuiSharedCostLibraryStateServiceInterface,
  SharedCostLibraryFeatureModule,
} from '@hcworkspace/ecui/shared/cost-library/feature';
import { SharedCostTypesDataAccessModule } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { SharedCostTypesFeatureModule } from '@hcworkspace/ecui/shared/cost-types/feature';
import { EstimatesConfig, SharedEstimatesDataAccessModule } from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  StateService as EcuiSharedEstimatesStateServiceInterface,
  SharedEstimatesFeatureModule,
} from '@hcworkspace/ecui/shared/estimates/feature';
import { SharedFormulaEngineDataAccessModule } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { SharedFormulaEngineFeatureModule } from '@hcworkspace/ecui/shared/formula-engine/feature';
import { SharedFormulasDataAccessModule } from '@hcworkspace/ecui/shared/formulas/data-access';
import { SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { SharedLabEqDbFeatureModule } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { SharedUnitsDataAccessModule } from '@hcworkspace/ecui/shared/units/data-access';
import {
  StateService as EcuiUtilsCommonStateServiceInterface,
  UtilsCommonModule,
} from '@hcworkspace/ecui/utils-common';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { BnNgIdleService } from 'bn-ng-idle';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { estimatesConfig } from './module-configs/estimates.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { formulaEngineConfig } from './module-configs/formula-engine.config';
import { loggerConfig } from './module-configs/logger.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { FeatureFlagsApiService } from './module-services/feature-flags-api.service';
import { FeatureFlagsAuthService } from './module-services/feature-flags-auth.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { TermsStateService } from './module-services/terms-state.service';
// import { applicationSettingsConfig } from './module-configs/application-settings.config';
import {
  EcuiGraphicalTakeoffFeatureModule,
  StateService as GraphicalTakeoffStateServiceInterface,
} from '@hcworkspace/ecui/graphical-takeoff/feature';
import {
  StateService as EcuiSharedComponentsStateServiceInterface,
  TwineSharedComponentsModule,
} from '@hcworkspace/ecui/shared/components';
import {
  EcuiSharedTakeoffCalculatorFeatureModule,
  StateService as EcuiSharedTakeoffCalculatorStateServiceInterface,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import {
  ApplicationSettingsFacade,
  WindowToken,
  windowProvider,
} from '@hcworkspace/shared/application-settings/data-access';
import { StateService as ApplicationSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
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
  SharedLayersDataAccessModule,
  LayersStateService as layersStateServiceInterface,
} from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StateService as SharedStylesFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import {
  StateService as SharedAnnonationsDataAccessStateServiceInterface,
  SharedAnnotationsDataAccessModule,
} from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  SharedAnnotationsFeatureModule,
  StateService as SharedAnnotationsStateServiceInterface,
} from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingAutoRenameDataAccessModule } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { StateService as AutoRenameFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedScalesDataAccessModule } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { StateService as SharedScalesStateServiceInterface } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import {
  SharedViewsDataAccessModule,
  ViewsStateService as ViewsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawing-views/data-access';
import {
  StateService as DrawingsDataAccessStateServiceInterface,
  SharedDrawingsDataAccessModule,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  SharedDrawingsFeatureModule,
  StateService as SharedDrawingsStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { StateService as GraphicalTakeoffSettingsStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-feature';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  StateService as SharedEstimatingSymbolPointsDataAccessStateServiceInterface,
  SharedSymbolPointsDataAccessModule,
} from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { StateService as SharedEstimatingSymbolPointsFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { SharedKeyQuantityTypesFeatureModule } from 'libs/ecui/shared/keyquantitytypes/feature/src/lib/shared-keyquantitytypes-feature.module';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import { OrchestrationFacade } from './+state/orchestration.facade';
import * as fromOrchestration from './+state/orchestration.reducer';
import { AppEndpointModule } from './app-endpoint.module';
import { annotationsConfig } from './module-configs/annotations.config';
import { autoRenameConfig } from './module-configs/auto-rename-data-access.config';
import { drawingsConfig } from './module-configs/drawings-data-access-config';
import { layersConfig } from './module-configs/layers.config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { patternConfig } from './module-configs/pattern.config';
import { scalesConfig } from './module-configs/scales.config';
import { symbolPointsConfig } from './module-configs/symbolPoints.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import { AutoRenameFeatureStateService } from './module-services/auto-rename-feature-state.service';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { EcuiGraphicalTakeoffStateService } from './module-services/ecui-graphical-takeoff-state.service';
import { EcuiSharedComponentsStateService } from './module-services/ecui-shared-components-state.service';
import { EcuiSharedCostLibraryStateService } from './module-services/ecui-shared-cost-library-state.service';
import { EcuiSharedEstimatesStateService } from './module-services/ecui-shared-estimates-state.service';
import { EcuiSharedTakeoffCalculatorStateService } from './module-services/ecui-shared-takeoff-calculator-state.service';
import { EcuiUiCommonStateService } from './module-services/ecui-shared-ui-common-state.service';
import { EcuiUtilsCommonStateService } from './module-services/ecui-shared-utils-common-state.service';
import { LayersStateApiService } from './module-services/layers-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { SharedCanvasFrameworkFeatureStateService } from './module-services/shared-canvas-framework-feature-state.service';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './module-services/shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-feature-state.service';
import { SharedEstimatingSymbolPointsDataAccessStateService } from './module-services/shared-estimating-symbol-points-data-access-state.service';
import { SharedEstimatingSymbolPointsFeatureStateService } from './module-services/shared-estimating-symbol-points-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './module-services/shared-graphical-takeoff-settings-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { SharedStylesFeatureStateService } from './module-services/shared-styles-feature-state.service';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';

const browserWindow = window || {};
const env = browserWindow['__environment'] || {};

@NgModule({
  declarations: [AppComponent, TwineLocComponent, AccessForbiddenComponent],
  providers: [
    { provide: MepFeatureApi, useExisting: FeatureFlagsApiService },
    { provide: MepFeatureAuthApi, useExisting: FeatureFlagsAuthService },
    // For now, Twine doesn't need AppSettingsStateService calls.
    // Since it is abstract class, I'm providing it as service here and returning empty value.
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => environment.env,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => environment.region,
    },
    {
      provide: TERMS_CONFIG_COMMON_TAG,
      useFactory: () => environment.termsCommonTag,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    { provide: WindowToken, useFactory: windowProvider },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
    OrchestrationFacade,
    ApplicationSettingsFacade,
    { provide: EcuiSharedComponentsStateServiceInterface, useExisting: EcuiSharedComponentsStateService },
    { provide: EcuiSharedCostLibraryStateServiceInterface, useExisting: EcuiSharedCostLibraryStateService },
    { provide: EcuiSharedEstimatesStateServiceInterface, useExisting: EcuiSharedEstimatesStateService },
    { provide: EcuiUiCommonStateServiceInterface, useExisting: EcuiUiCommonStateService },
    { provide: EcuiUtilsCommonStateServiceInterface, useExisting: EcuiUtilsCommonStateService },

    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    { provide: ApplicationSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
    { provide: GraphicalTakeoffStateServiceInterface, useExisting: EcuiGraphicalTakeoffStateService },
    { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
    { provide: layersStateServiceInterface, useExisting: LayersStateApiService },
    { provide: SharedScalesStateServiceInterface, useExisting: SharedScalesStateService },
    { provide: DrawingsDataAccessStateServiceInterface, useExisting: DrawingsDataAccessStateService },
    { provide: SharedDrawingsStateServiceInterface, useExisting: SharedDrawingsStateService },
    { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: SharedAutocountFeatureStateServiceInterface, useExisting: SharedAutocountFeatureStateService },
    { provide: SharedAnnonationsDataAccessStateServiceInterface, useExisting: SharedAnnotationsDataAccessStateService },
    {
      provide: SharedCanvasFrameworkFeatureStateServiceInterface,
      useExisting: SharedCanvasFrameworkFeatureStateService,
    },
    {
      provide: SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffDataAccessStateService,
    },
    { provide: GraphicalTakeoffSettingsStateServiceInterface, useExisting: SharedGraphicalTakeoffSettingsStateService },
    { provide: EcuiSharedTakeoffCalculatorStateServiceInterface, useExisting: EcuiSharedTakeoffCalculatorStateService },
    {
      provide: ViewsDataAccessStateServiceInterface,
      useExisting: ViewsDataAccessStateService,
    },
    { provide: SharedStylesFeatureStateServiceInterface, useExisting: SharedStylesFeatureStateService },
    {
      provide: EstimatesConfig,
      useValue: estimatesConfig,
    },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    BnNgIdleService,
    {
      provide: SharedGraphicalTakeoffFeatureStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffFeatureStateService,
    },
    { provide: AutoRenameFeatureStateServiceInterface, useExisting: AutoRenameFeatureStateService },
    {
      provide: SharedEstimatingSymbolPointsDataAccessStateServiceInterface,
      useExisting: SharedEstimatingSymbolPointsDataAccessStateService,
    },
    {
      provide: SharedEstimatingSymbolPointsFeatureStateServiceInterface,
      useExisting: SharedEstimatingSymbolPointsFeatureStateService,
    },
  ],
  imports: [
    AppEndpointModule,
    BrowserModule,
    HttpClientModule,
    SharedProjectsDataAccessModule.forRoot(projectConfig),
    SharedWorkBreakdownStructuresDataAccessModule.forRoot(workBreakdownStructuresConfig),
    SharedCostLibraryDataAccessModule.forRoot(costLibraryConfig),
    SharedCostTypesDataAccessModule.forRoot(costLibraryConfig),
    SharedLabEqDbDataAccessModule.forRoot(laborEquipDatabasesConfig),
    SharedFormulaEngineDataAccessModule.forRoot(formulaEngineConfig),
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
    SharedAutocountDataAccessModule.forRoot(patternConfig),
    SharedDrawingsDataAccessModule.forRoot(drawingsConfig),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    SharedViewsDataAccessModule.forRoot(viewsConfig),
    SharedSymbolPointsDataAccessModule.forRoot(symbolPointsConfig),
    MultiWindowModule.forRoot({
      keyPrefix: 'ngxmw_',
      heartbeat: 1000,
      newWindowScan: 5000,
      messageTimeout: 10000,
      windowTimeout: 15000,
      windowSaveStrategy: WindowSaveStrategy.NONE,
    }),
    UtilsCommonModule,
    SharedEstimatesFeatureModule,
    SharedDrawingsFeatureModule,
    SharedAnnotationsFeatureModule,
    SharedCanvasFrameworkFeatureModule,
    SharedEstimatesDataAccessModule.forRoot(estimatesConfig),
    SharedUnitsFeatureModule,
    SharedUnitsDataAccessModule.forRoot(unitConfig),
    FormulasModule,
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
    StoreRouterConnectingModule.forRoot(),
    // !env.production ? StoreDevtoolsModule.instrument() : [],
    StoreDevtoolsModule.instrument(), // I've turned this on full time because the new way of setting config values isn't getting production set correctly.
    // we'll have to revisit prior to release
    AppRoutingModule,
    UiCommonModule,
    FeatureToggleModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig),
    EcuiGraphicalTakeoffFeatureModule,
    SharedProjectsFeatureModule,
    SharedWorkBreakdownStructuresFeatureModule,
    EcuiSharedTakeoffCalculatorFeatureModule,
    TwineSharedComponentsModule,
    SharedCostTypesFeatureModule,
    SharedCostLibraryFeatureModule,
    SharedFormulaEngineFeatureModule,
    SharedCostLibraryDataAccessModule,
    SharedKeyQuantityTypesFeatureModule,
    SharedCostTypesDataAccessModule,
    SharedLabEqDbFeatureModule,
    SharedUnitsDataAccessModule,
    SharedFormulasDataAccessModule,
    SharedApplicationNavigationDataAccessModule,
    SharedApplicationNavigationFeatureModule,
    SharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule,
    WjGridModule,
    WjInputModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthConfig),
    EffectsModule.forRoot([LoginOrchestrationEffects, OrchestrationEffects, MepAuthenticateEffects]),
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedMepLicenseFeatureModule,
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule,
    // SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedPlatformGainsightUtilModule,
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    SharedEstimatingAutoRenameDataAccessModule.forRoot(autoRenameConfig),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
  constructor(service: TranslocoService) {
    let cultureLanguage = getBrowserCultureLang();
    switch (cultureLanguage) {
      case 'en-US':
      case 'en':
        cultureLanguage = 'en-US';
        break;
      case 'nl':
        cultureLanguage = 'nl';
        break;
      default:
        cultureLanguage = 'en-US';
        break;
    }
    service.setActiveLang(cultureLanguage);

    if (environment.useWijmo && environment.wijmoLIC && environment.wijmoLIC.trim() !== '') {
      wijmo.setLicenseKey(environment.wijmoLIC);
    }
  }
}

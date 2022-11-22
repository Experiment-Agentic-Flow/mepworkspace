import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
// import { ParentnavComponent } from './parentnav/parentnav.component';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { AppRoutingModule } from './app-routing.module';
import { reducers, metaReducers } from './+state/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { persistConfig } from './module-configs/persistConfig';
import { TwinePersistModule } from '@hcworkspace/ecui/twine-persist';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
// TODO: Add app to paths in tsconfig
import { CommonSvgIconCollection } from '../assets/images/CommonSvgIconCollection';
import { NavigationSvgIconCollection } from '../assets/images/NavigationSvgIconCollection';
import { WizardSvgIconCollection } from '../assets/images/WizardSvgIconCollection';
// TODO: Location and sharing w/ others
import { TwineLocComponent } from './TwineLocComponent';
import { UiCommonModule, StateService as EcuiUiCommonStateServiceInterface } from '@hcworkspace/ecui/ui-common';
import { mepFeatureConfig } from './module-configs/mepFeatureConfig';
import { FeatureToggleModule } from 'ngx-feature-toggle';

//Translation
import { translocoLoader, defaultsTranslocoConfig } from './transloco.loader';
import {
  TranslocoModule,
  TRANSLOCO_CONFIG,
  TranslocoConfig,
  TranslocoService,
  getBrowserCultureLang,
} from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';

import * as wijmo from '@grapecity/wijmo';
import { environment } from '../environments/environment';
import { mepAuthConfig } from './module-configs/mepAuthConfig';
import { SharedUnitsFeatureModule } from '@hcworkspace/ecui/shared/units/feature';
import { unitConfig } from './module-configs/unit.config';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';
import { SharedProjectsDataAccessModule } from '@hcworkspace/ecui/shared/projects/data-access';
import { projectConfig } from './module-configs/project.config';
import { SharedProjectsFeatureModule } from '@hcworkspace/ecui/shared/projects/feature';
import { SharedWorkBreakdownStructuresDataAccessModule } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { SharedWorkBreakdownStructuresFeatureModule } from 'libs/ecui/shared/work-breakdown-structures/feature/src/lib/shared-work-breakdown-structures-feature.module';
import { workBreakdownStructuresConfig } from './module-configs/workBreakdownStructuresConfig';
import { costLibraryConfig } from './module-configs/cost-library.config';
import { laborEquipDatabasesConfig } from './module-configs/labor-equip-databases.config';
import { laborEquipTradesConfig } from './module-configs/labor-equip-trades.config';
import { formulaEngineConfig } from './module-configs/formula-engine.config';
import { SharedCostTypesDataAccessModule } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { SharedCostTypesFeatureModule } from '@hcworkspace/ecui/shared/cost-types/feature';
import {
  SharedEstimatesFeatureModule,
  StateService as EcuiSharedEstimatesStateServiceInterface,
} from '@hcworkspace/ecui/shared/estimates/feature';
import { EstimatesConfig, SharedEstimatesDataAccessModule } from '@hcworkspace/ecui/shared/estimates/data-access';
import { estimatesConfig } from './module-configs/estimates.config';
import { SharedCostLibraryDataAccessModule } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  SharedCostLibraryFeatureModule,
  StateService as EcuiSharedCostLibraryStateServiceInterface,
} from '@hcworkspace/ecui/shared/cost-library/feature';
import { TwineuiFormulaEngineDataAccessModule } from '@hcworkspace/ecui/formula-engine/data-access';
import { TwineuiFormulaEngineFeatureModule } from '@hcworkspace/ecui/formula-engine/feature';
import {
  SharedLabEqDbDataAccessModule,
  SharedLabEqTradesDataAccessModule,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import {
  UtilsCommonModule,
  StateService as EcuiUtilsCommonStateServiceInterface,
} from '@hcworkspace/ecui/utils-common';
import { SharedLabEqDbFeatureModule } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { SharedUnitsDataAccessModule } from '@hcworkspace/ecui/shared/units/data-access';
import { SharedFormulasDataAccessModule } from '@hcworkspace/ecui/shared/formulas/data-access';
import { BnNgIdleService } from 'bn-ng-idle';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import {
  HttpInterceptService,
  SharedMepAuthenticateDataAccessModule,
  MepAuthenticateEffects,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsApiService } from './module-services/feature-flags-api.service';
import { FeatureFlagsAuthService } from './module-services/feature-flags-auth.service';
import { StateService as SharedLoginOrchestrationStateServiceInterface } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { SharedApplicationLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { DataPersistence } from '@nrwl/angular';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { loggerConfig } from './module-configs/logger.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { termsConfig } from './module-configs/terms.config';
import { TermsStateService } from './module-services/terms-state.service';
// import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import {
  ApplicationSettingsFacade,
  SharedApplicationSettingsDataAccessModule,
  windowProvider,
  WindowToken,
} from '@hcworkspace/shared/application-settings/data-access';
import { StateService as ApplicationSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
import { NavigationStateService } from './module-services/navigation-state.service';
import { NAVIGATION_STATE_SERVICE, SharedApplicationShellFeatureModule } from '@hcworkspace/shared/application/shell/feature';
import { SharedApplicationShellDataAccessModule } from '@hcworkspace/shared/application/shell/data-access';
import { gainsightConfig } from './module-configs/gainsight.config';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';

import {
  TwineSharedComponentsModule,
  StateService as EcuiSharedComponentsStateServiceInterface,
} from '@hcworkspace/ecui/shared/components';
import {
  SharedDrawingsDataAccessModule,
  StateService as DrawingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  SharedDrawingsFeatureModule,
  StateService as SharedDrawingsStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { drawingsConfig } from './module-configs/drawings-data-access-config';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { StateService as SharedAnnotationsUtilStateServiceInterface } from '@hcworkspace/shared/estimating/annotations/util';
import {
  SharedAnnotationsDataAccessModule,
  StateService as SharedAnnonationsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  SharedAnnotationsFeatureModule,
  StateService as SharedAnnotationsStateServiceInterface,
} from '@hcworkspace/shared/estimating/annotations/feature';
import { annotationsConfig } from './module-configs/annotations.config';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAnnotationsUtilStateService } from './module-services/shared-annotations-util-state.service';
import {
  SharedCanvasFrameworkFeatureModule,
  StateService as SharedCanvasFrameworkFeatureStateServiceInterface,
} from '@hcworkspace/shared/canvas-framework/feature';
import { StateService as SharedCanvasFrameworkUtilStateServiceInterface } from '@hcworkspace/shared/canvas-framework/util';
import { SharedCanvasFrameworkFeatureStateService } from './module-services/shared-canvas-framework-feature-state.service';
import { SharedCanvasFrameworkUtilStateService } from './module-services/shared-canvas-framework-util-state.service';
import {
  EcuiGraphicalTakeoffFeatureModule,
  StateService as GraphicalTakeoffStateServiceInterface,
} from '@hcworkspace/ecui/graphical-takeoff/feature';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { StateService as GraphicalTakeoffSettingsStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-feature';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { SharedGraphicalTakeoffSettingsStateService } from './module-services/shared-graphical-takeoff-settings-state.service';
import { SharedStylesDataAccessModule } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { stylesConfig } from './module-configs/styles.config';
import {
  LayersStateService as layersStateServiceInterface,
  SharedLayersDataAccessModule,
} from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { layersConfig } from './module-configs/layers.config';
import { LayersStateApiService } from './module-services/layers-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import { SharedScalesDataAccessModule } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { StateService as SharedScalesStateServiceInterface } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import { scalesConfig } from './module-configs/scales.config';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import {
  SharedViewsDataAccessModule,
  ViewsStateService as ViewsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { viewsConfig } from './module-configs/views.config';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { symbolPointsConfig } from './module-configs/symbolPoints.config';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { EcuiGraphicalTakeoffStateService } from './module-services/ecui-graphical-takeoff-state.service';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/autocount/feature';
import { autocountConfig } from './module-configs/autocount.config';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import * as fromOrchestration from './+state/orchestration.reducer';
import { OrchestrationFacade } from './+state/orchestration.facade';
import { SharedKeyQuantityTypesFeatureModule } from 'libs/ecui/shared/keyquantitytypes/feature/src/lib/shared-keyquantitytypes-feature.module';
import { EcuiSharedTakeoffCalculatorFeatureModule } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { EcuiSharedComponentsStateService } from './module-services/ecui-shared-components-state.service';
import { EcuiSharedCostLibraryStateService } from './module-services/ecui-shared-cost-library-state.service';
import { EcuiSharedEstimatesStateService } from './module-services/ecui-shared-estimates-state.service';
import { EcuiUiCommonStateService } from './module-services/ecui-shared-ui-common-state.service';
import { EcuiUtilsCommonStateService } from './module-services/ecui-shared-utils-common-state.service';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';

const browserWindow = window || {};
const env = browserWindow['__environment'] || {};

@NgModule({
  // declarations: [AppComponent, ParentnavComponent, TwineLocComponent],   // removed ParentNavComponent as a) not used and b) failing unit tests
  declarations: [AppComponent, TwineLocComponent, AccessForbiddenComponent],
  providers: [
    // { provide: MepFeatureAuthApi, useExisting: MepFeatureAuthService },
    // { provide: MepAuthApi, useExisting: MepAuthApiService },
    //{ provide: LicenseApi, useExisting: LicenseApiService },
    { provide: MepFeatureApi, useExisting: FeatureFlagsApiService },
    { provide: MepFeatureAuthApi, useExisting: FeatureFlagsAuthService },
    // For now, Twine doesn't need AppSettingsStateService calls.
    // Since it is abstract class, I'm providing it as service here and returning empty value.
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    { provide: WindowToken, useFactory: windowProvider },
    {
      provide: TRANSLOCO_CONFIG,
      useValue: defaultsTranslocoConfig as TranslocoConfig,
    },
    translocoLoader,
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
    { provide: SharedAnnotationsUtilStateServiceInterface, useExisting: SharedAnnotationsUtilStateService },
    {
      provide: SharedCanvasFrameworkFeatureStateServiceInterface,
      useExisting: SharedCanvasFrameworkFeatureStateService,
    },
    {
      provide: SharedCanvasFrameworkUtilStateServiceInterface,
      useExisting: SharedCanvasFrameworkUtilStateService,
    },
    { provide: GraphicalTakeoffSettingsStateServiceInterface, useExisting: SharedGraphicalTakeoffSettingsStateService },
    {
      provide: ViewsDataAccessStateServiceInterface,
      useExisting: ViewsDataAccessStateService,
    },
    {
      provide: EstimatesConfig,
      useValue: estimatesConfig,
    },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    {
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
    BnNgIdleService,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    NxModule.forRoot(),
    SharedProjectsDataAccessModule.forRoot(projectConfig),
    SharedWorkBreakdownStructuresDataAccessModule.forRoot(workBreakdownStructuresConfig),
    SharedCostLibraryDataAccessModule.forRoot(costLibraryConfig),
    SharedCostTypesDataAccessModule.forRoot(costLibraryConfig),
    SharedLabEqDbDataAccessModule.forRoot(laborEquipDatabasesConfig),
    SharedLabEqTradesDataAccessModule.forRoot(laborEquipTradesConfig),
    TwineuiFormulaEngineDataAccessModule.forRoot(formulaEngineConfig),
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
    SharedAutocountDataAccessModule.forRoot(autocountConfig),
    SharedDrawingsDataAccessModule.forRoot(drawingsConfig),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedStylesDataAccessModule.forRoot(stylesConfig),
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
    MatIconModule,
    UtilsCommonModule,
    SharedEstimatesFeatureModule,
    SharedDrawingsFeatureModule,
    SharedAnnotationsFeatureModule,
    SharedCanvasFrameworkFeatureModule,
    SharedEstimatesDataAccessModule.forRoot(estimatesConfig),
    // LicenseModule.forRoot(licenseConfig),
    SharedUnitsFeatureModule,
    SharedUnitsDataAccessModule.forRoot(unitConfig),
    FormulasModule,
    TwinePersistModule.forRoot(persistConfig),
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
    // StoreModule.forFeature('feature', featureReducer, { initialState: featureInitialState }),
    // StoreModule.forFeature('license', licenseReducer, { initialState: initialStateLicense }),
    // EffectsModule.forFeature([LicenseEffects]),
    // StoreModule.forFeature('customer', customerReducer, { initialState: initialStateCust }),
    // EffectsModule.forFeature([CustomerEffects]),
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
    TwineuiFormulaEngineFeatureModule,
    SharedCostLibraryDataAccessModule,
    SharedKeyQuantityTypesFeatureModule,
    SharedCostTypesDataAccessModule,
    SharedLabEqDbFeatureModule,
    SharedUnitsDataAccessModule,
    SharedFormulasDataAccessModule,
    SharedApplicationShellDataAccessModule,
    SharedApplicationShellFeatureModule,
    SharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    WjGridModule,
    WjInputModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthConfig),
    EffectsModule.forRoot([DataPersistence, LoginOrchestrationEffects, OrchestrationEffects, MepAuthenticateEffects]),
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedMepLicenseFeatureModule,
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    // SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedGainsightDataAccessModule,
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
  constructor(sanitizer: DomSanitizer, iconRegistry: MatIconRegistry, service: TranslocoService) {
    CommonSvgIconCollection.register(iconRegistry, sanitizer);
    NavigationSvgIconCollection.register(iconRegistry, sanitizer);
    WizardSvgIconCollection.register(iconRegistry, sanitizer);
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

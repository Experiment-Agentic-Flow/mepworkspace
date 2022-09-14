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
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
// import { /*MepauthenticateModule, MepAuthApi,*/ WindowToken, windowProvider } from '@hcworkspace/ecui/mepauthenticate';
import { mepFeatureConfig } from './module-configs/mepFeatureConfig';
//import { MepFeatureApiService } from './module-services/MepFeatureApi.service';
//import { MepFeatureAuthService } from "./module-services/MepFeatureAuthService";
// import { /*featureReducer,*/ featureInitialState } from '@hcworkspace/ecui/twine-persist';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import {
  ApplicationSettingsModule,
  AppSettingsStateService as AppSettingsStateServiceInterface,
} from '@hcworkspace/ecui/application-settings';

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
//import { TwineHttpInterceptService } from './services/TwineHttpIntercept.Service';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from '@grapecity/wijmo.angular2.input';

import * as wijmo from '@grapecity/wijmo';
import { environment } from '../environments/environment';
//import { MepAuthApiService } from './module-services/MepAuthApi.service';
import { mepAuthConfig } from './module-configs/mepAuthConfig';
//import { ApplicationSettingsModule } from '@hcworkspace/ecui/application-settings';
import { applicationSettingsConfig as appSettingsConfig } from './module-configs/settings-service-config';
//import { AppSettingsStateService as AppSettingsStateServiceInterface } from '@hcworkspace/ecui/application-settings';
// import { LicenseModule, LicenseApi } from '@hcworkspace/ecui/meplicense';
// import { licenseConfig } from './module-configs/licenseConfig';
//import { LicenseApiService } from './module-services/LicenseApi.service';
import { TwineuiUnitsDataAccessModule } from '@hcworkspace/ecui/units/data-access';
import { TwineuiUnitsFeatureModule } from '@hcworkspace/ecui/units/feature';
import { unitConfig } from './module-configs/unit.config';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';
import { TwineuiProjectsDataAccessModule } from '@hcworkspace/ecui/projects/data-access';
import { projectConfig } from './module-configs/project.config';
import { TwineuiProjectsFeatureModule } from '@hcworkspace/ecui/projects/feature';
import { TwineuiWorkBreakdownStructuresDataAccessModule } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { TwineuiWorkBreakdownStructuresFeatureModule } from 'libs/ecui/twineui/work-breakdown-structures/feature/src/lib/twineui-work-breakdown-structures-feature.module';
import { workBreakdownStructuresConfig } from './module-configs/workBreakdownStructuresConfig';
import { costLibraryConfig } from './module-configs/cost-library.config';
import { formulaEngineConfig } from './module-configs/formula-engine.config';
import { TwineuiCostTypesDataAccessModule } from '@hcworkspace/ecui/cost-types/data-access';
import { TwineuiCostTypesFeatureModule } from '@hcworkspace/ecui/cost-types/feature';
import { TwineuiEstimatesFeatureModule } from '@hcworkspace/ecui/estimates/feature';
import { EstimatesConfig, TwineuiEstimatesDataAccessModule } from '@hcworkspace/ecui/estimates/data-access';
import { estimatesConfig } from './module-configs/estimates.config';
import { TwineuiCostLibraryDataAccessModule } from '@hcworkspace/ecui/cost-library/data-access';
import { TwineuiCostLibraryFeatureModule } from '@hcworkspace/ecui/cost-library/feature';
import { TwineuiFormulaEngineDataAccessModule } from '@hcworkspace/ecui/formula-engine/data-access';
import { TwineuiFormulaEngineFeatureModule } from '@hcworkspace/ecui/formula-engine/feature';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { SharedCostLibraryFeatureModule } from '@hcworkspace/ecui/shared/cost-library/feature';
import { SharedCostLibraryDataAccessModule } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { SharedCostTypesFeatureModule } from '@hcworkspace/ecui/shared/cost-types/feature';
import { SharedCostTypesDataAccessModule } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TwineuiLabEqDbDataAccessModule } from '@hcworkspace/ecui/labor-equip-databases/data-access';
import { TwineuiLabEqDbFeatureModule } from '@hcworkspace/ecui/labor-equip-databases/feature';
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
import { StateService as SharedLoginOrchestrationStateServiceInterface } from '@hcworkspace/shared/login-orchestration/data-access';
import { SharedLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/login-orchestration/data-access';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { DataPersistence } from '@nrwl/angular';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/mep-license/feature';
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
import { NAVIGATION_STATE_SERVICE, SharedNavigationFeatureModule } from '@hcworkspace/shared/navigation/feature';
import { SharedNavigationDataAccessModule } from '@hcworkspace/shared/navigation/data-access';
import { gainsightConfig } from './module-configs/gainsight.config';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';

import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import {
  SharedDrawingsDataAccessModule,
  StateService as DrawingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/drawings/data-access';
import {
  SharedDrawingsFeatureModule,
  StateService as SharedDrawingsStateServiceInterface,
} from '@hcworkspace/shared/drawings/feature';
import { drawingsConfig } from './module-configs/drawings-data-access-config';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { StateService as SharedAnnotationsUtilStateServiceInterface } from '@hcworkspace/shared/annotations/util';
import {
  SharedAnnotationsDataAccessModule,
  StateService as SharedAnnonationsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/annotations/data-access';
import { SharedAnnotationsFeatureModule, StateService as SharedAnnotationsStateServiceInterface } from '@hcworkspace/shared/annotations/feature';
import { annotationsConfig } from './module-configs/annotations.config';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAnnotationsUtilStateService } from './module-services/shared-annotations-util-state.service';
import { SharedCanvasFrameworkFeatureModule, StateService as SharedCanvasFrameworkFeatureStateServiceInterface } from '@hcworkspace/shared/canvas-framework/feature';
import { StateService as SharedCanvasFrameworkUtilStateServiceInterface } from '@hcworkspace/shared/canvas-framework/util';
import { SharedCanvasFrameworkFeatureStateService } from './module-services/shared-canvas-framework-feature-state.service';
import { SharedCanvasFrameworkUtilStateService } from './module-services/shared-canvas-framework-util-state.service';
import { EcuiGraphicalTakeoffFeatureModule, StateService as GraphicalTakeoffStateServiceInterface } from '@hcworkspace/ecui/graphical-takeoff/feature';
import {
  SharedUserSettingsDataAccessModule,
  StateService as SharedUserSettingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/user-settings/data-access';
import { StateService as SharedUserSettingsStateServiceInterface } from '@hcworkspace/shared/estimating/user-settings/feature';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { SharedUserSettingsDataAccessStateService } from './module-services/shared-user-settings-data-access-state.service';
import { SharedUserSettingsStateService } from './module-services/shared-user-settings-state.service';
import { SharedStylesDataAccessModule } from '@hcworkspace/shared/styles/data-access';
import { stylesConfig } from './module-configs/styles.config';
import {
  LayersStateService as layersStateServiceInterface,
  SharedLayersDataAccessModule,
} from '@hcworkspace/shared/layers/data-access';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/layers/feature';
import { layersConfig } from './module-configs/layers.config';
import { LayersStateApiService } from './module-services/layers-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import { SharedScalesDataAccessModule } from '@hcworkspace/shared/scales/data-access';
import { StateService as SharedScalesStateServiceInterface } from '@hcworkspace/shared/scales/feature';
import { scalesConfig } from './module-configs/scales.config';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import {
  SharedViewsDataAccessModule,
  ViewsStateService as ViewsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/views/data-access';
import { viewsConfig } from './module-configs/views.config';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { symbolPointsConfig } from './module-configs/symbolPoints.config';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/symbol-points/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { EcuiGraphicalTakeoffStateService } from './module-services/ecui-graphical-takeoff-state.service';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/autocount/feature';
import { autocountConfig } from './module-configs/autocount.config';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import * as fromOrchestration from './+state/orchestration.reducer';
import { OrchestrationFacade } from './+state/orchestration.facade';
import { TwineuiKeyQuantityTypesFeatureModule } from "libs/ecui/twineui/keyquantitytypes/feature/src/lib/twineui-keyquantitytypes-feature.module";
import { SharedKeyQuantityTypesFeatureModule } from "libs/ecui/shared/keyquantitytypes/feature/src/lib/shared-keyquantitytypes-feature.module";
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
    { provide: AppSettingsStateServiceInterface, useExisting: '' },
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
    { provide: SharedUserSettingsStateServiceInterface, useExisting: SharedUserSettingsStateService },
    {
      provide: SharedUserSettingsDataAccessStateServiceInterface,
      useExisting: SharedUserSettingsDataAccessStateService,
    },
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
    TwineuiProjectsDataAccessModule.forRoot(projectConfig),
    TwineuiWorkBreakdownStructuresDataAccessModule.forRoot(workBreakdownStructuresConfig),
    TwineuiCostLibraryDataAccessModule.forRoot(costLibraryConfig),
    TwineuiCostTypesDataAccessModule.forRoot(costLibraryConfig),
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
    TwineuiEstimatesFeatureModule,
    SharedDrawingsFeatureModule,
    SharedAnnotationsFeatureModule,
    SharedCanvasFrameworkFeatureModule,
    TwineuiEstimatesDataAccessModule.forRoot(estimatesConfig),
    // LicenseModule.forRoot(licenseConfig),
    TwineuiUnitsFeatureModule,
    TwineuiUnitsDataAccessModule.forRoot(unitConfig),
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
    ApplicationSettingsModule.forRoot(appSettingsConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig),
    EcuiGraphicalTakeoffFeatureModule,
    TwineuiProjectsFeatureModule,
    TwineuiWorkBreakdownStructuresFeatureModule,
    TwineSharedComponentsModule,
    TwineuiCostTypesFeatureModule,
    TwineuiKeyQuantityTypesFeatureModule,
    TwineuiCostLibraryFeatureModule,
    TwineuiFormulaEngineFeatureModule,
    SharedCostLibraryFeatureModule,
    SharedCostLibraryDataAccessModule,
    SharedCostTypesFeatureModule,
    SharedKeyQuantityTypesFeatureModule,
    SharedCostTypesDataAccessModule,
    SharedLabEqDbDataAccessModule,
    TwineuiLabEqDbDataAccessModule,
    TwineuiLabEqDbFeatureModule,
    SharedUnitsDataAccessModule,
    SharedFormulasDataAccessModule,
    SharedNavigationDataAccessModule,
    SharedNavigationFeatureModule,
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
    SharedLoginOrchestrationDataAccessModule,
    SharedGainsightDataAccessModule,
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
        cultureLanguage = 'nl-SX';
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

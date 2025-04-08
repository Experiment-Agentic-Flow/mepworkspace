import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule, signal } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import {
  EcuiGraphicalTakeoffFeatureModule,
  StateService as GraphicalTakeoffStateServiceInterface,
} from '@hcworkspace/ecui/graphical-takeoff/feature';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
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
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { SharedLabEqDbFeatureModule } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { SharedProjectsDataAccessModule } from '@hcworkspace/ecui/shared/projects/data-access';
import { SharedProjectsFeatureModule } from '@hcworkspace/ecui/shared/projects/feature';
import {
  EcuiSharedTakeoffCalculatorFeatureModule,
  StateService as EcuiSharedTakeoffCalculatorStateServiceInterface,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { SharedUnitsDataAccessModule } from '@hcworkspace/ecui/shared/units/data-access';
import { SharedUnitsFeatureModule } from '@hcworkspace/ecui/shared/units/feature';
import { SharedWorkBreakdownStructuresDataAccessModule } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { StateService as EcuiUiCommonStateServiceInterface, UiCommonModule } from '@hcworkspace/ecui/ui-common';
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
  ApplicationSettingsFacade,
  SharedApplicationSettingsDataAccessModule,
  WindowToken,
  windowProvider,
} from '@hcworkspace/shared/application-settings/data-access';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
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
  SharedDrawingsFeatureModule,
  StateService as SharedDrawingsStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimatesApiService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { StateService as SharedGraphicalTakeoffMainFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { StateService as GraphicalTakeoffSettingsStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-feature';
import { provideSharedGraphicalTakeoffConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { LOGGER_CONFIG } from '@hcworkspace/shared/utilities/logger';
import * as wijmo from '@mescius/wijmo';
import { WjGridModule } from '@mescius/wijmo.angular2.grid';
import { WjInputModule } from '@mescius/wijmo.angular2.input';
import { TranslocoModule, TranslocoService, getBrowserCultureLang, provideTransloco } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { BnNgIdleService } from 'bn-ng-idle';
import { SharedKeyQuantityTypesFeatureModule } from 'libs/ecui/shared/keyquantitytypes/feature/src/lib/shared-keyquantitytypes-feature.module';
import { SharedWorkBreakdownStructuresFeatureModule } from 'libs/ecui/shared/work-breakdown-structures/feature/src/lib/shared-work-breakdown-structures-feature.module';
import LogRocket from 'logrocket';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import { environment } from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { TwineLocComponent } from './TwineLocComponent';
import { AppEndpointModule } from './app-endpoint.module';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';
import { annotationsConfig } from './module-configs/annotations.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { costLibraryConfig } from './module-configs/cost-library.config';
import { estimatesConfig } from './module-configs/estimates.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { formulaEngineConfig } from './module-configs/formula-engine.config';
import { laborEquipDatabasesConfig } from './module-configs/labor-equip-databases.config';
import { layersConfig } from './module-configs/layers.config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { mepAuthConfig } from './module-configs/mepAuthConfig';
import { mepFeatureConfig } from './module-configs/mepFeatureConfig';
import { projectConfig } from './module-configs/project.config';
import { scalesConfig } from './module-configs/scales.config';
import { unitConfig } from './module-configs/unit.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { workBreakdownStructuresConfig } from './module-configs/workBreakdownStructuresConfig';
import { EcuiGraphicalTakeoffStateService } from './module-services/ecui-graphical-takeoff-state.service';
import { EcuiSharedCostLibraryStateService } from './module-services/ecui-shared-cost-library-state.service';
import { EcuiSharedEstimatesStateService } from './module-services/ecui-shared-estimates-state.service';
import { EcuiSharedTakeoffCalculatorStateService } from './module-services/ecui-shared-takeoff-calculator-state.service';
import { EcuiUiCommonStateService } from './module-services/ecui-shared-ui-common-state.service';
import { EcuiUtilsCommonStateService } from './module-services/ecui-shared-utils-common-state.service';
import { LayersStateApiService } from './module-services/layers-state.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { SharedCanvasFrameworkFeatureStateService } from './module-services/shared-canvas-framework-feature-state.service';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './module-services/shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-feature-state.service';
import { SharedEstimatingGraphicalTakeoffMainFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-main-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './module-services/shared-graphical-takeoff-settings-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { SharedStylesFeatureStateService } from './module-services/shared-styles-feature-state.service';
import { TermsStateService } from './module-services/terms-state.service';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimatesApiService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { sharedEstimatingDrawingsConfig } from './module-configs/shared-estimating-drawings.config';
import { LOGGER_CONFIG } from '@hcworkspace/shared/utilities/logger';
import LogRocket from 'logrocket';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco.loader';

const browserWindow = window || {};
const env = browserWindow['__environment'] || {};

@NgModule({
  declarations: [AppComponent, TwineLocComponent, AccessForbiddenComponent],
  providers: [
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
      provide: LOGGER_CONFIG,
      useFactory: () => ({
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
      }),
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    provideSharedGraphicalTakeoffConfig(() => ({
      feature_areaTool: signal(true),
      feature_multiPage: signal(true),
    })),
    { provide: WindowToken, useFactory: windowProvider },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    {
      provide: EstimatesApi,
      useClass: EstimatesApiService,
    },
    provideTranslocoLocale(),
    ApplicationSettingsFacade,
    { provide: EcuiSharedCostLibraryStateServiceInterface, useExisting: EcuiSharedCostLibraryStateService },
    { provide: EcuiSharedEstimatesStateServiceInterface, useExisting: EcuiSharedEstimatesStateService },
    { provide: EcuiUiCommonStateServiceInterface, useExisting: EcuiUiCommonStateService },
    { provide: EcuiUtilsCommonStateServiceInterface, useExisting: EcuiUtilsCommonStateService },

    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    { provide: GraphicalTakeoffStateServiceInterface, useExisting: EcuiGraphicalTakeoffStateService },
    { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
    { provide: layersStateServiceInterface, useExisting: LayersStateApiService },
    { provide: SharedScalesStateServiceInterface, useExisting: SharedScalesStateService },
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
      provide: ProjectsConfig,
      useValue: projectConfig,
    },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    {
      provide: SHARED_ESTIMATING_DRAWINGS_CONFIG,
      useValue: sharedEstimatingDrawingsConfig,
    },
    BnNgIdleService,
    {
      provide: SharedGraphicalTakeoffFeatureStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffFeatureStateService,
    },
    {
      provide: SharedGraphicalTakeoffMainFeatureStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffMainFeatureStateService,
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
    SharedAutocountDataAccessModule,
    SharedDrawingsDataAccessModule,
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    SharedViewsDataAccessModule.forRoot(viewsConfig),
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
    StoreRouterConnectingModule.forRoot(),
    StoreDevtoolsModule.instrument({ connectInZone: true }), // I've turned this on full time because the new way of setting config values isn't getting production set correctly.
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
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedPlatformGainsightUtilModule,
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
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

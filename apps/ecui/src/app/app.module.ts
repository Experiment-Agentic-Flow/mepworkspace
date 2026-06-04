import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { computed, inject, NgModule, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BrowserModule } from '@angular/platform-browser';
import {
  EcuiGraphicalTakeoffFeatureModule,
  StateService as GraphicalTakeoffStateServiceInterface,
  provideEcuiSharedGraphicalTakeoffConfig,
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
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
// Ensure the file exists or update the path to the correct location
import {
  StateService as EcuiSharedEstimatesStateServiceInterface,
  SharedEstimatesFeatureModule,
} from '@hcworkspace/ecui/shared/estimates/feature';
import { SharedFormulaEngineDataAccessModule } from '@hcworkspace/ecui/shared/formula-engine/data-access';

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
import { NavigationFacade, SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import {
  SharedLayersDataAccessModule,
} from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StateService as SharedStylesFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import {
  StateService as SharedAnnonationsDataAccessStateServiceInterface,
  SharedAnnotationsDataAccessModule,
} from '@hcworkspace/shared/estimating/annotations/data-access';
import { SharedEstimatingDrawingCompareDataAccessModule } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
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
} from '@hcworkspace/shared/estimating/drawings/feature';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimatesApiService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SharedEstimatesIndustriesDataAccessModule } from '@hcworkspace/shared/estimating/industries/data-access';
import { SharedUserCompanySettingsDataAccessModule } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import {
  ProjectsConfig,
  SharedPlatformProjectsDataAccessModule,
} from '@hcworkspace/shared/platform/projects/data-access';
import { SharedTermsOfServiceDataAccessModule } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { LOGGER_CONFIG } from '@hcworkspace/shared/utilities/logger';
import { WjGridModule } from '@mescius/wijmo.angular2.grid';
import { WjInputModule } from '@mescius/wijmo.angular2.input';
import { TranslocoModule, TranslocoService, getBrowserCultureLang, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { BnNgIdleService } from 'bn-ng-idle';
import { SharedKeyQuantityTypesFeatureModule } from '@hcworkspace/ecui/shared/keyquantitytypes/feature';
import { SharedWorkBreakdownStructuresFeatureModule } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import LogRocket from 'logrocket';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import { environment } from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { CompanySetupEffects } from './+state/company-setup/company-setup.effects';
import { AppEndpointModule } from './app-endpoint.module';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AccessForbiddenComponent } from './components/access-forbidden/access-forbidden.component';
import { drawingCompareServiceConfig } from './module-configs/drawing-compare-service.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { costLibraryConfig } from './module-configs/cost-library.config';
import { estimatesConfig } from './module-configs/estimates.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { formulaEngineConfig } from './module-configs/formula-engine.config';
import { laborEquipDatabasesConfig } from './module-configs/labor-equip-databases.config';
import { layersConfig } from './module-configs/layers.config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { mepEmailConfig } from './module-configs/mep-email.config'; // Verify this file exists
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { mepAuthConfig } from './module-configs/mepAuthConfig';
import { navigationConfig } from './module-configs/navigation.config';
import { mepFeatureConfig } from './module-configs/mepFeatureConfig';
import { projectConfig } from './module-configs/project.config';
import { scalesConfig } from './module-configs/scales.config';
import { sharedEstimatingDrawingsConfig } from './module-configs/shared-estimating-drawings.config';
import { unitConfig } from './module-configs/unit.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { workBreakdownStructuresConfig } from './module-configs/workBreakdownStructuresConfig';
import { EcuiGraphicalTakeoffStateService } from './module-services/ecui-graphical-takeoff-state.service';
import { EcuiSharedCostLibraryStateService } from './module-services/ecui-shared-cost-library-state.service';
import { EcuiSharedEstimatesStateService } from './module-services/ecui-shared-estimates-state.service';
import { EcuiSharedTakeoffCalculatorStateService } from './module-services/ecui-shared-takeoff-calculator-state.service';
import { EcuiUiCommonStateService } from './module-services/ecui-shared-ui-common-state.service';
import { EcuiUtilsCommonStateService } from './module-services/ecui-shared-utils-common-state.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './module-services/shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-feature-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { SharedStylesFeatureStateService } from './module-services/shared-styles-feature-state.service';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco.loader';
import { COMPANY_SETUP_FEATURE_KEY, companySetupReducer, initialCompanySetupState } from './+state/company-setup/company-setup.reducer';
import { provideUserCompanySettingsConfig } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { provideUserProfileConfig, UserProfileConfig } from '@hcworkspace/shared/user-profile/api';
import { map } from 'rxjs/operators';
import { menuType } from './menu/menu-type';

const browserWindow = window || {};
const env = browserWindow['__environment'] || {};

@NgModule({
  declarations: [AppComponent, AccessForbiddenComponent],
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
      provide: MepEmailConfig,
      useValue: mepEmailConfig,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    provideEcuiSharedGraphicalTakeoffConfig(),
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
    { provide: GraphicalTakeoffStateServiceInterface, useExisting: EcuiGraphicalTakeoffStateService },
    { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
    { provide: SharedScalesStateServiceInterface, useExisting: SharedScalesStateService },
    { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: SharedAutocountFeatureStateServiceInterface, useExisting: SharedAutocountFeatureStateService },
    { provide: SharedAnnonationsDataAccessStateServiceInterface, useExisting: SharedAnnotationsDataAccessStateService },
    {
      provide: SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffDataAccessStateService,
    },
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
    provideUserCompanySettingsConfig(() => {
      return {
        feature_companyDetails: signal(environment.featureCompanyDetails)
      };
    }),
    provideUserProfileConfig((): UserProfileConfig => {
      const navigationFacade = inject(NavigationFacade);
      const canSignOut = toSignal(
        navigationFacade.menuType$.pipe(map((type) => type !== menuType.shared)),
        { initialValue: true },
      );
      return {
        isNewUserProfileEnabled: signal(true),
        canSignOut,
      };
    }),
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
    SharedAnnotationsDataAccessModule,
    SharedEstimatingDrawingCompareDataAccessModule.forRoot(drawingCompareServiceConfig),
    SharedAutocountDataAccessModule,
    SharedDrawingsDataAccessModule,
    SharedEstimatesIndustriesDataAccessModule,
    SharedUserCompanySettingsDataAccessModule,
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    SharedViewsDataAccessModule.forRoot(viewsConfig),
    MultiWindowModule.forRoot({
      keyPrefix: 'ngxmw_',
      heartbeat: 1000,
      newWindowScan: 5000,
      messageTimeout: 90000, // setInterval for inactive tabs will not actually execute on the heartbeat time, can actually go up to a minute, prevent the messages from being discarded
      windowTimeout: 90000, // setInterval for inactive tabs will not actually execute on the heartbeat time, can actually go up to a minute, prevent the window from being discarded
      windowSaveStrategy: WindowSaveStrategy.NONE,
    }),
    UtilsCommonModule,
    SharedEstimatesFeatureModule,
    SharedDrawingsFeatureModule,
    SharedAnnotationsFeatureModule,
    SharedEstimatesDataAccessModule.forRoot(estimatesConfig),
    SharedUnitsFeatureModule,
    SharedUnitsDataAccessModule.forRoot(unitConfig),
    FormulasModule,
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: true,
        strictActionImmutability: true,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    StoreModule.forFeature(COMPANY_SETUP_FEATURE_KEY, companySetupReducer, { initialState: initialCompanySetupState }),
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
    SharedCostLibraryDataAccessModule,
    SharedKeyQuantityTypesFeatureModule,
    SharedCostTypesDataAccessModule,
    SharedLabEqDbFeatureModule,
    SharedUnitsDataAccessModule,
    SharedFormulasDataAccessModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedPlatformProjectsDataAccessModule,
    SharedLegacyUiModule,
    TranslocoModule,
    TranslocoLocaleModule,
    WjGridModule,
    WjInputModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthConfig),
    EffectsModule.forRoot([LoginOrchestrationEffects, OrchestrationEffects, MepAuthenticateEffects, CompanySetupEffects]),
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedMepLicenseFeatureModule,
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedPlatformGainsightUtilModule,
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedPlatformProjectsDataAccessModule,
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
  }
}

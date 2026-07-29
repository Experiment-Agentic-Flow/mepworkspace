import { DragDropModule } from '@angular/cdk/drag-drop';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { EnvironmentProviders, NgModule, Provider, computed, inject, signal } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HcuiBidBreakdownDataAccessModule } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { HcuiCloseoutDataAccessModule } from '@hcworkspace/hcui/closeout/data-access';
import { HcuiCloseoutFeatureModule } from '@hcworkspace/hcui/closeout/feature';
import { HcuiEstimateExportDataAccessModule } from '@hcworkspace/hcui/estimate-export/data-access';
import { HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';
import { HcuiMcaaDataAccessModule } from '@hcworkspace/hcui/mcaa/data-access';
import { HcuiMcaaFeatureModule } from '@hcworkspace/hcui/mcaa/feature';
import { HcuiProjectsFeatureModule } from '@hcworkspace/hcui/projects/feature';
import { ReportsComponent } from '@hcworkspace/hcui/shared/reports/feature';
import { HcuiSharedUtilBreadcrumbsModule } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { StateService as TakeoffCustomItemsDataAccessStateServiceInterface } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { StateService as TakeoffCustomItemsStateServiceInterface } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { StateService as TakeoffEstimateAssembliesStateServiceInterface } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { TakeoffFavoritesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { HcuiTakeoffLibraryFeatureStateService } from '@hcworkspace/hcui/takeoff/library/feature';
import { TakeoffRecommendedFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/recommended/feature';
import {
  HcuiTakeoffSplitDrawingFeatureModule,
  HcuiTakeoffSplitWindowFeatureModule,
} from '@hcworkspace/hcui/takeoff/split-window/feature';
import { StateService as SummaryStateServiceInterface } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { ManageTypicalsComponent } from '@hcworkspace/hcui/takeoff/typicals/feature';
import { HcuiWbsOrchestrationDataAccessModule } from '@hcworkspace/hcui/wbs/orchestration/data-access';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedContactsFeatureModule } from '@hcworkspace/shared-platform-mep-contacts-feature';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { SharedApplicationLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { SharedContentDistributorManagementFeatureModule } from '@hcworkspace/shared/content/distributor/management/feature';
import { DISTRIBUTOR_MANAGEMENT_CONFIG } from '@hcworkspace/shared/content/distributor/management/feature';
import {
  SharedContentDistributorPricingFeatureModule,
  StateService as SharedContentPricingStateServiceInterface,
} from '@hcworkspace/shared/content/distributor/pricing/feature';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { SharedLayersDataAccessModule } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StateService as SharedStylesFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { SharedAnnotationsDataAccessModule } from '@hcworkspace/shared/estimating/annotations/data-access';
import { SharedEstimatingDrawingCompareDataAccessModule } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { StateService as SharedAnnotationsStateServiceInterface } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingAttachmentsFeatureModule } from '@hcworkspace/shared/estimating/attachments/feature';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/autocount/feature';
import {
  SharedEstimatingContentProviderFavoriteListsFeatureModule,
  StateService as SharedEstimatingContentProviderFavoriteListsFeatureStateServiceInterface,
} from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { SharedEstimatingContentProviderItemLibraryFeatureModule } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { SharedEstimatingContentProviderTopazAssembliesFeatureModule } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { SharedEstimatingContentProviderTopazComponentFeatureModule } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { SharedEstimatingContentProviderTrimbleLibraryDataAccessModule } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import { SharedEstimatingContentProviderTrimbleLibraryFeatureModule } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import { TRIMBLE_SEARCH_PROVIDER_CONFIGS } from '@hcworkspace/shared/estimating/content/item-library/feature';
import {
  CustomAssembliesApiService,
  SharedAssembliesDataAccessModule,
} from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import {
  AssembliesComponent,
  AssemblyBuilderComponent,
} from '@hcworkspace/shared/estimating/content/assembly-library/feature';
import { SharedEstimatingContentTopazDataAccessModule } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { SharedScalesDataAccessModule } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { StateService as SharedScalesStateServiceInterface } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import {
  SharedViewsDataAccessModule,
  ViewsStateService as ViewsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { SharedDrawingsDataAccessModule } from '@hcworkspace/shared/estimating/drawings/data-access';
import { provideIndustriesConfig } from '@hcworkspace/shared/estimating/industries/api';
import { SharedSchedulesDataAccessModule } from '@hcworkspace/shared/estimating/schedules/data-access';
import { SharedUserCompanySettingsDataAccessModule } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import {
  SharedEstimatingGridViewsDataAccessModule,
  GRID_VIEWS_CONFIG,
  GridViewsConfig,
} from '@hcworkspace/shared/estimating/grid-views/data-access';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';

import {
  SharedEstimatingFavoriteListsFeatureModule,
} from '@hcworkspace/shared/estimating/content/favorites/feature';
import { SharedEstimatingItemLibraryFeatureModule } from '@hcworkspace/shared/estimating/content/item-library/feature';
import { SharedEstimatingItemLibraryUtilModule } from '@hcworkspace/shared/estimating/content/item-library/util';
import { DrawingsNavigationService } from '@hcworkspace/shared/estimating/drawings/feature';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import { provideSharedGraphicalTakeoffConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  SharedLegacyUtilsCommonModule,
  StateService as UtilsCommonStateServiceInterface,
} from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService, SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import {
  PROJECTS_FEATURE_KEY,
  ProjectsConfig,
  ProjectsEffects,
  SharedPlatformProjectsDataAccessModule,
  initialState as projectsInitialState,
  reducer as projectsReducer,
} from '@hcworkspace/shared/platform/projects/data-access';
import { StateService as ProjectSharedFeatureStateServiceInterface } from '@hcworkspace/shared/platform/projects/feature';
import { SharedTermsOfServiceDataAccessModule } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { LOGGER_CONFIG } from '@hcworkspace/shared/utilities/logger';
import { HcuiTakeoffEstimateFeatureModule } from '@hcworkspace/takeoff/estimate/feature';

import { HcuiTakeoffSummaryDataAccessModule } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { ConnectionInterruptedComponent } from '@hcworkspace/shared/application/network/feature';
import { provideAssembliesListDeletionHandler } from '@hcworkspace/shared/estimating/content/assembly-library/feature';
import { provideDrawingsConfig } from '@hcworkspace/shared/estimating/drawings/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { provideUserCompanySettingsConfig } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { SharedEstimatingUserInterfaceDirectivesModule } from '@hcworkspace/shared/estimating/user-interface/directives';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import {
  HcuiTakeoffOrchestratorDataAccessModule,
  TakeoffOrchestratorDataAccessStateServiceInterface,
} from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { Action, StoreModule } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { DxMenuModule, DxPopoverModule, DxTooltipModule } from 'devextreme-angular';
import LogRocket from 'logrocket';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import * as env from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { OrchestrationFacade } from './+state/orchestration.facade';
import * as fromOrchestration from './+state/orchestration.reducer';
import { TakeoffWorkflowsOrchestrationEffects } from './+state/takeoff-orchestration/takeoff-workflows.orchestration.effects';
import { AppEndpointModule } from './app-endpoint.module';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { McaaUserSettingComponent } from './mcaa-user-setting/mcaa-user-setting.component';
import { MenuConfigFactory } from './menu/menu-config-factory';
import { drawingCompareServiceConfig } from './module-configs/drawing-compare-service.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { attachmentsConfig } from './module-configs/attachments.config';
import { estimatesConfig } from './module-configs/estimates.config';
import { layersConfig } from './module-configs/layers.config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepEmailConfig } from './module-configs/mep-email.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { projectsConfig } from './module-configs/projects.config';
import { scalesConfig } from './module-configs/scales.config';
import { sharedEstimatingDrawingsConfig } from './module-configs/shared-estimating-drawings.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { SharedContentPricingStateService } from './module-services/shared-content-pricing-state.service';
import { SharedEstimatingContentProviderFavoriteListsFeatureStateService } from './module-services/shared-estimating-content-provider-favorite-lists-feature-state.service';
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './module-services/shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-feature-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { ProjectsSharedFeatureStateService } from './module-services/shared-projects-state.service';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { SharedStylesFeatureStateService } from './module-services/shared-styles-feature-state.service';
import { SummaryFeatureStateService } from './module-services/summary-feature-state.service';
import { TakeoffCustomItemsDataAccessStateService } from './module-services/takeoff-custom-items-data-access-state.service';
import { TakeoffCustomItemsStateService } from './module-services/takeoff-custom-items-state.service';
import { TakeoffEstimateAssembliesStateService } from './module-services/takeoff-estimate-assemblies-state.service';
import { TakeoffFavoritesFeatureStateService } from './module-services/takeoff-favorites-state.service';
import { TakeoffLibraryStateService } from './module-services/takeoff-library-state.service';
import { TakeoffOrchestratorDataAccessStateService } from './module-services/takeoff-orchestrator-data-access-state.service';
import { TakeoffRecommendedFeatureStateService } from './module-services/takeoff-recommended-feature-state.service';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { NavigationService } from './services/navigation.service';
import { stateSanitizer } from './stateSanitizer';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco.loader';
import { provideUserProfileConfig, UserProfileConfig } from '@hcworkspace/shared/user-profile/api';
import { forkJoin, of, switchMap } from 'rxjs';
import { TrimbleContentExplorerSearchConfigFactory } from './services/factories/trimble-content-explorer-search-config.factory';
import { LOGIN_ORCHESTRATION_SKU } from '@hcworkspace/shared/application/login-orchestration/data-access';
import {
  TopazComponentContentProvider,
  TrimbleLibraryAssembliesContentProvider,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import {
  ItemLibraryContentProvider,
  ItemLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import {
  FAVORITE_LIST_ASSEMBLY_PROVIDERS,
  FAVORITE_LIST_COMPONENT_PROVIDERS,
  FAVORITE_LIST_SEARCH_CONFIGS,
} from '@hcworkspace/shared/estimating/content/favorites/feature';
import { TrimbleLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Region } from '@hcworkspace/data-models/estimate-models';

const providers: EnvironmentProviders | Provider = [
  {
    provide: ENVIRONMENT_TYPE,
    useFactory: () => env.environment.type,
  },
  {
    provide: DISTRIBUTOR_MANAGEMENT_CONFIG,
    useFactory: () => ({
      showRelationsAdditionalColumns$: of(env.environment.features.showRelationsAdditionalColumns),
      requestSupplierFromAddress: env.environment.requestSupplierFromAddress,
      requestSupplierFromName: env.environment.requestSupplierFromName,
      requestSupplierToAddress: env.environment.requestSupplierToAddress,
      requestSupplierToName: env.environment.requestSupplierToName,
    }),
  },
  {
    provide: ENVIRONMENT_REGION,
    useFactory: () => env.environment.region,
  },
  {
    provide: TRIMBLE_SEARCH_PROVIDER_CONFIGS,
    useFactory: () => inject(TrimbleContentExplorerSearchConfigFactory).getSearchConfigs(),
  },
  {
    provide: TERMS_CONFIG_COMMON_TAG,
    useFactory: () => env.environment.termsCommonTag,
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
  { provide: TakeoffFavoritesFeatureStateServiceInterface, useExisting: TakeoffFavoritesFeatureStateService },
  { provide: TakeoffEstimateAssembliesStateServiceInterface, useExisting: TakeoffEstimateAssembliesStateService },
  { provide: SummaryStateServiceInterface, useExisting: SummaryFeatureStateService },
  { provide: HcuiTakeoffLibraryFeatureStateService, useExisting: TakeoffLibraryStateService },
  { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
  { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
  { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
  { provide: SharedStylesFeatureStateServiceInterface, useExisting: SharedStylesFeatureStateService },
  { provide: SharedScalesStateServiceInterface, useExisting: SharedScalesStateService },
  { provide: SharedContentPricingStateServiceInterface, useExisting: SharedContentPricingStateService },
  {
    provide: DrawingsNavigationService,
    useExisting: NavigationService,
  },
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
      industries: [Industry.Electrical, Industry.Mechanical],
    };
  }),
  provideSharedGraphicalTakeoffConfig(() => {
    const featureFlagsApi = inject(FeatureFlagsApi);
    const licenseApi = inject(LicenseApi);

    const disableAiFeatures = computed(() =>
      ['SUB-ACEEST-D', 'SUB-TC1ACEEST-D', 'SUB-ACEEST-MIG-D', 'SUB-ACEST-EDU', 'BN-TRM-TC1EST-ACE'].includes(
        licenseApi.productSku()
      )
    );

    return {
      feature_addersElevation: featureFlagsApi.getFlagStatus('TruEst_LC_AddersElevation'),
      feature_areaTool: featureFlagsApi.getFlagStatus('TruEst_LC_AreaAnnotation'),
      feature_debugPanel: featureFlagsApi.getFlagStatus('LC_DebugTools'),
      feature_mergeSplit: featureFlagsApi.getFlagStatus('TruEst_LC_MergeSplitAnnotations'),
      feature_multiPage: featureFlagsApi.getFlagStatus('TruEst_LC_MultiPageRuns'),
      feature_ai_auto_count: featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutoCountAI'),
      feature_ai_auto_count_toggle: featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutoCountAIToggle'),
      feature_ai_takeoff_receptacles: featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoffReceptacles'),
      feature_ai_takeoff_all: computed(
        () => !disableAiFeatures() && featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoffAll')()
      ),
      feature_ai_scales: computed(
        () => !disableAiFeatures() && featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoffScales')()
      ),
      feature_ai_symbol_library: computed(
        () =>
          !disableAiFeatures() && featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoffCompanyAILibrary')()
      ),
      feature_ai_rename: computed(
        () => !disableAiFeatures() && featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_ExtractDrawingTitleBlockInfo')()
      ),
      feature_autoBranching: computed(
        () => !disableAiFeatures() && featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutoBranching')()
      ),
      feature_ai_takeoff_schedules: computed(
        () => !disableAiFeatures() && featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoffSchedules')()
      ),
      //When this is enabled for all users in hcui, set this flag to signal(true)
      feature_ai_takeoff_designations: featureFlagsApi.getFlagStatus('TruEst_DesignationLinkAutocount'),
    };
  }),

  provideUserCompanySettingsConfig(() => {
    return {
      feature_companyDetails: signal(env.environment.featureCompanyDetails),
    };
  }),
  {
    provide: SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface,
    useExisting: SharedEstimatingGraphicalTakeoffDataAccessStateService,
  },
  {
    provide: SharedAutocountFeatureStateServiceInterface,
    useExisting: SharedAutocountFeatureStateService,
  },
  {
    provide: ProjectSharedFeatureStateServiceInterface,
    useExisting: ProjectsSharedFeatureStateService,
  },
  {
    provide: ViewsDataAccessStateServiceInterface,
    useExisting: ViewsDataAccessStateService,
  },
  {
    provide: NAVIGATION_STATE_SERVICE,
    useExisting: NavigationStateService,
  },
  {
    provide: LOGIN_ORCHESTRATION_SKU,
    useValue: 'estimationmepSku',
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
    provide: SHARED_ESTIMATING_DRAWINGS_CONFIG,
    useValue: sharedEstimatingDrawingsConfig,
  },
  {
    provide: MepEmailConfig,
    useValue: mepEmailConfig,
  },
  OrchestrationFacade,
  MenuConfigFactory,
  { provide: CustomAssembliesApi, useExisting: CustomAssembliesApiService },
  {
    provide: SharedGraphicalTakeoffFeatureStateServiceInterface,
    useExisting: SharedEstimatingGraphicalTakeoffFeatureStateService,
  },
  {
    provide: TakeoffOrchestratorDataAccessStateServiceInterface,
    useExisting: TakeoffOrchestratorDataAccessStateService,
  },
  {
    provide: TakeoffCustomItemsDataAccessStateServiceInterface,
    useExisting: TakeoffCustomItemsDataAccessStateService,
  },
  { provide: TakeoffRecommendedFeatureStateServiceInterface, useExisting: TakeoffRecommendedFeatureStateService },
  { provide: TakeoffCustomItemsStateServiceInterface, useExisting: TakeoffCustomItemsStateService },
  {
    provide: SharedEstimatingContentProviderFavoriteListsFeatureStateServiceInterface,
    useExisting: SharedEstimatingContentProviderFavoriteListsFeatureStateService,
  },
  {
    provide: FAVORITE_LIST_ASSEMBLY_PROVIDERS,
    useFactory: (
      trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider,
      workbenchAssembliesContentProvider: WorkbenchAssembliesContentProvider
    ) => of([trimbleLibraryAssembliesContentProvider, workbenchAssembliesContentProvider]),
    deps: [TrimbleLibraryAssembliesContentProvider, WorkbenchAssembliesContentProvider],
  },
  {
    provide: FAVORITE_LIST_COMPONENT_PROVIDERS,
    useFactory: (
      topazComponentContentProvider: TopazComponentContentProvider,
      itemLibraryProvider: ItemLibraryContentProvider
    ) => of([topazComponentContentProvider, itemLibraryProvider]),
    deps: [TopazComponentContentProvider, ItemLibraryContentProvider],
  },
  {
    provide: FAVORITE_LIST_SEARCH_CONFIGS,
    useFactory: () => {
      const trimbleFactory = inject(TrimbleLibrarySearchConfigFactory);
      const topazAssembliesFactory = inject(TopazAssembliesSearchConfigFactory);
      const workbenchFactory = inject(WorkbenchAssembliesSearchConfigFactory);
      const itemLibraryFactory = inject(ItemLibrarySearchConfigFactory);
      const featureFlagsApi = inject(FeatureFlagsApi);
      return (region: Region) =>
        featureFlagsApi.isUkLicenseFlag$.pipe(
          switchMap((isUKLicense) => {
            const configs = isUKLicense
              ? [
                  trimbleFactory.getSearchConfig(TopazComponentProvider.UK, LaborUnits.TrimbleLabor, region),
                  topazAssembliesFactory.getSearchConfig(TopazAssembliesProvider.UK),
                ]
              : [
                  trimbleFactory.getSearchConfig(TopazComponentProvider.NA, LaborUnits.TrimbleLabor, region),
                  topazAssembliesFactory.getSearchConfig(TopazAssembliesProvider.NA),
                ];
            configs.push(workbenchFactory.getSearchConfig());
            configs.push(itemLibraryFactory.getSearchConfig(region));
            return forkJoin(configs);
          })
        );
    },
  },
  provideDrawingsConfig(() => {
    // Presence of `delegateScaleChangeHandling` is used as a boolean flag by DrawingsConfigService.
    // Provide a no-op to indicate delegation is configured without dispatching actions.
    return {
      delegateScaleChangeHandling: true,
      showSpinnerDuringScaleChange: signal(true),
    };
  }),
  provideUserProfileConfig((): UserProfileConfig => {
    return {
      networkUrl: signal('https://networkcommunity.trimble.com/estimation-mep-589'),
      showMCAATokenLink: signal(true),
      isNewUserProfileEnabled: signal(true),
    };
  }),
  provideAssembliesListDeletionHandler(),
  { provide: GRID_VIEWS_CONFIG, useValue: { saveScope: 'user' } as GridViewsConfig },
  { provide: ENVIRONMENT_APPLICATION_ID, useFactory: () => env.environment.applicationId },
];
if (env.environment.type === 'dev') {
  providers.push(
    provideStoreDevtools({
      stateSanitizer: stateSanitizer,
      // actionSanitizer: Redacts NgRx actions for Store Devtools to avoid logging sensitive payloads
      // Also prevents circular serialization issues by stripping payloads from NgRx actions
      actionSanitizer: (action) => {
        if (action.type.includes('ngrx')) {
          return { type: action.type } as Action<string>;
        }

        return action;
      },
      maxAge: 50, // Retains last 50 states / actions
      logOnly: true, // Restrict extension to log-only mode i.e. no state changes such as rollback, commit, or manual dispatch
      autoPause: true, // Pauses recording actions and state changes when the extension window is not open
      trace: false, //  If set to true, will include stack trace for every dispatched action, so you can see it in trace tab jumping directly to that part of code
      traceLimit: 75, // maximum stack trace frames to be stored (in case trace option was provided as true)
      connectInZone: true, // If set to true, the connection is established within the Angular zone
    })
  );
}
@NgModule({
  declarations: [McaaUserSettingComponent, AppComponent],
  providers: providers,
  imports: [
    AppEndpointModule,
    SharedEstimatingContentProviderTopazComponentFeatureModule,
    SharedEstimatingContentProviderTrimbleLibraryFeatureModule,
    SharedEstimatingContentProviderTrimbleLibraryDataAccessModule,
    SharedLegacyUtilsCommonModule,
    HttpClientModule,
    BrowserModule,
    DxPopoverModule,
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    DxTooltipModule,
    DxMenuModule,
    HcuiEstimatesFeatureModule,
    SharedDrawingsDataAccessModule,
    SharedEstimatingContentTopazDataAccessModule,
    SharedUserCompanySettingsDataAccessModule,
    HcuiBidBreakdownDataAccessModule,
    SharedEstimatingGridViewsDataAccessModule,
    HcuiCloseoutDataAccessModule,
    HcuiCloseoutFeatureModule,
    HcuiEstimatesDataAccessModule,
    SharedPlatformProjectsDataAccessModule,
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: env.environment.type === 'dev',
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    StoreModule.forFeature(PROJECTS_FEATURE_KEY, projectsReducer, { initialState: projectsInitialState }),
    EffectsModule.forRoot([
      OrchestrationEffects,
      TakeoffWorkflowsOrchestrationEffects,
      LoginOrchestrationEffects,
      MepAuthenticateEffects,
      ProjectsEffects,
    ]),
    SharedPlatformGainsightUtilModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig),
    StoreRouterConnectingModule.forRoot(),
    AppRoutingModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DragDropModule,
    SharedContactsFeatureModule,
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    HcuiTakeoffEstimateFeatureModule,
    SharedTermsOfServiceDataAccessModule,
    FeatureToggleModule,
    HcuiMcaaDataAccessModule.forRoot(),
    HcuiMcaaFeatureModule,
    HcuiWbsOrchestrationDataAccessModule,
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedViewsDataAccessModule.forRoot(viewsConfig),
    HcuiEstimateExportDataAccessModule,
    HcuiTakeoffSummaryDataAccessModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedAutocountDataAccessModule,
    SharedAnnotationsDataAccessModule,
    SharedEstimatingDrawingCompareDataAccessModule.forRoot(drawingCompareServiceConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedEstimatingAttachmentsFeatureModule.forRoot(attachmentsConfig),
    SharedContentDistributorManagementFeatureModule,
    SharedLegacyUiModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedContentProviderAssemblyLibraryAssembliesDataAccessModule,
    SharedContentDistributorPricingFeatureModule,
    HcuiProjectsFeatureModule,
    MultiWindowModule.forRoot({
      keyPrefix: 'ngxmw_',
      heartbeat: 1000,
      newWindowScan: 5000,
      messageTimeout: 10000,
      windowTimeout: 15000,
      windowSaveStrategy: WindowSaveStrategy.NONE,
    }),
    HcuiTakeoffOrchestratorDataAccessModule,
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    AssembliesComponent,
    AssemblyBuilderComponent,
    SharedAssembliesDataAccessModule,
    SharedSchedulesDataAccessModule,
    SharedEstimatingContentProviderTopazAssembliesFeatureModule,
    HcuiSharedUtilBreadcrumbsModule,
    SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule,
    SharedEstimatingFavoriteListsFeatureModule,
    HcuiEstimatesDataAccessModule,
    HcuiTakeoffSplitDrawingFeatureModule,
    HcuiTakeoffSplitWindowFeatureModule,
    SharedEstimatingContentProviderFavoriteListsFeatureModule,
    SharedEstimatingItemLibraryFeatureModule,
    SharedEstimatingContentProviderItemLibraryFeatureModule,
    SharedEstimatingItemLibraryUtilModule,
    ReportsComponent,
    ManageTypicalsComponent,
    SharedEstimatingUserInterfaceDirectivesModule,
    ConnectionInterruptedComponent,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
  constructor() {}
}

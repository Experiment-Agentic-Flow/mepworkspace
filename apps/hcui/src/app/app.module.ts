import { DragDropModule } from '@angular/cdk/drag-drop';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { EnvironmentProviders, NgModule, Provider, computed, inject } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CtuiContentProvidersFeatureModule } from '@hcworkspace/ctui/content-providers/feature';
import { HcuiCloseoutDataAccessModule } from '@hcworkspace/hcui/closeout/data-access';
import { HcuiCloseoutFeatureModule } from '@hcworkspace/hcui/closeout/feature';
import { HcuiContentProvidersFeatureModule } from '@hcworkspace/hcui/content-providers/feature';
import { HcuiContentProvidersTopazComponentDataAccessModule } from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import { HcuiEstimateExportDataAccessModule } from '@hcworkspace/hcui/estimate-export/data-access';
import { HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import {
  HcuiEstimatesFeatureModule,
} from '@hcworkspace/hcui/estimates/feature';
import { HcuiMcaaDataAccessModule } from '@hcworkspace/hcui/mcaa/data-access';
import {
  HcuiMcaaFeatureModule,
  StateService as McaaFeatureStateServiceInterface,
} from '@hcworkspace/hcui/mcaa/feature';
import {
  HcuiProjectsFeatureModule,
  StateService as ProjectsHcuiFeatureStateServiceInterface,
} from '@hcworkspace/hcui/projects/feature';
import { ReportsComponent } from '@hcworkspace/hcui/shared/reports/feature';
import {
  BreadcrumbsStateService as BreadcrumbsStateServiceInterface,
  HcuiSharedUtilBreadcrumbsModule,
} from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { StateService as TakeoffCustomItemsDataAccessStateServiceInterface } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { StateService as TakeoffCustomItemsStateServiceInterface } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { StateService as TakeoffEstimateAssembliesStateServiceInterface } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { TakeoffFavoritesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { HvacTakeoffDataAccessStateService } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { TakeoffHvacFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { LibraryTakeoffDataAccessStateService } from '@hcworkspace/hcui/takeoff/library/data-access';
import { HcuiTakeoffLibraryFeatureStateService } from '@hcworkspace/hcui/takeoff/library/feature';
import { TakeoffRecommendedFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/recommended/feature';
import {
  PrimaryDrawingStateService as HcuiSplitPrimaryDrawingFeatureStateServiceInterface,
  HcuiTakeoffSplitDrawingFeatureModule,
  HcuiTakeoffSplitWindowFeatureModule,
} from '@hcworkspace/hcui/takeoff/split-window/feature';
import { StateService as SummaryStateServiceInterface } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { ManageTypicalsComponent } from '@hcworkspace/hcui/typicals/feature';
import { WbsStateService as WbsStateServiceInterface } from '@hcworkspace/hcui/wbs/data-access';
import { HcuiWbsOrchestrationDataAccessModule } from '@hcworkspace/hcui/wbs/orchestration/data-access';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedContactsFeatureModule } from '@hcworkspace/shared-platform-mep-contacts-feature';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { StateService as LicenseStateServiceInterface } from '@hcworkspace/shared/application/guard/data-access';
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
  StateService as DistributorManagementFeatureStateServiceInterface,
  SharedContentDistributorManagementFeatureModule,
} from '@hcworkspace/shared/content/distributor/management/feature';
import {
  SharedContentDistributorPricingFeatureModule,
  StateService as SharedContentPricingStateServiceInterface,
} from '@hcworkspace/shared/content/distributor/pricing/feature';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { SharedContentProviderTopazAssembliesDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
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
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies/api';
import {
  CustomAssembliesApiService,
  SharedAssembliesDataAccessModule,
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssembliesComponent,
  AssemblyBuilderComponent,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { SharedScalesDataAccessModule } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { StateService as SharedScalesStateServiceInterface } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import {
  SharedViewsDataAccessModule,
  ViewsStateService as ViewsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { SharedDrawingsDataAccessModule } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedGraphicalTakeoffSettingsDataAccessModule } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { provideIndustriesConfig } from '@hcworkspace/shared/estimating/industries/api';

import { DrawingsNavigationService } from '@hcworkspace/shared/estimating/drawings/feature';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import {
  StateService as FavoriteListsFeatureStateServiceInterface,
  SharedEstimatingFavoriteListsFeatureModule,
} from '@hcworkspace/shared/estimating/favorite-lists/feature';
import { provideSharedGraphicalTakeoffConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  StateService as ItemLibraryFeatureStateServiceInterface,
  SharedEstimatingItemLibraryFeatureModule,
} from '@hcworkspace/shared/estimating/item-library/feature';
import { SharedEstimatingItemLibraryUtilModule } from '@hcworkspace/shared/estimating/item-library/util';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  SharedLegacyUtilsCommonModule,
  StateService as UtilsCommonStateServiceInterface,
} from '@hcworkspace/shared/legacy/utils-common';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import {
  PROJECTS_FEATURE_KEY,
  ProjectsConfig,
  ProjectsStateService as ProjectsDataAccessStateServiceInterface,
  ProjectsEffects,
  SharedPlatformProjectsDataAccessModule,
  initialState as projectsInitialState,
  reducer as projectsReducer,
} from '@hcworkspace/shared/platform/projects/data-access';
import { StateService as ProjectSharedFeatureStateServiceInterface } from '@hcworkspace/shared/platform/projects/feature';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { LOGGER_CONFIG } from '@hcworkspace/shared/utilities/logger';
import {
  HcuiTakeoffEstimateFeatureModule,
} from '@hcworkspace/takeoff/estimate/feature';

import { DrawingsEffects, handleScaleChangeRequested } from '@hcworkspace/hcui/drawings/data-access';
import { HcuiTakeoffSummaryDataAccessModule } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { ConnectionInterruptedComponent } from '@hcworkspace/shared/application/network/feature';
import { provideDrawingsConfig } from '@hcworkspace/shared/estimating/drawings/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { SharedEstimatingUserInterfaceDirectivesModule } from '@hcworkspace/shared/estimating/user-interface/directives';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { StateService as GraphicalTakeoffStateServiceInterface } from '@hcworkspace/takeoff/graphical/data-access';
import {
  HcuiTakeoffOrchestratorDataAccessModule,
  TakeoffOrchestratorDataAccessStateServiceInterface,
} from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { Action, Store, StoreModule } from '@ngrx/store';
import { provideStoreDevtools, StoreDevtoolsModule } from '@ngrx/store-devtools';
import { DxMenuModule, DxPopoverModule, DxTooltipModule } from 'devextreme-angular';
import LogRocket from 'logrocket';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import * as env from '../environments/environment';
import { FeatureFlags } from '../hcui-flags';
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
import { annotationsConfig } from './module-configs/annotations.config';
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
import { topazDataAccessConfig } from './module-configs/topaz-data-access.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { AssemblyTakeoffDataAccessStateService } from './module-services/assembly-takeoff-data-access-state.service';
import { DistributorManagementFeatureStateService } from './module-services/distributor-management-feature-state.service';
import { FavoriteListsFeatureStateService } from './module-services/favorite-lists-feature-state.service';
import { GraphicalTakeoffStateService } from './module-services/graphical-takeoff-state.service';
import { BreadcrumbsApiStateService } from './module-services/hcui-shared-util-breadcrumbs-state.service';
import { HcuiSplitPrimaryDrawingFeatureStateService } from './module-services/hcui-split-primary-drawing-feature-state.service';
import { HvacTakeoffStateService } from './module-services/hvac-takeoff-state.service';
import { ItemLibraryFeatureStateService } from './module-services/item-library-feature-state.service';
import { LayersStateApiService } from './module-services/layers-state.service';
import { LibraryTakeoffStateService } from './module-services/library-takeoff-state.service';
import { LicenseStateService } from './module-services/license-state.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { McaaFeatureStateService } from './module-services/mcaa-feature-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { ProjectsDataAccessStateService } from './module-services/projects-data-access-state.service';
import { ProjectsFeatureStateService } from './module-services/projects-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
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
import { TakeoffHvacFeatureStateService } from './module-services/takeoff-hvac-feature-state.service';
import { TakeoffLibraryStateService } from './module-services/takeoff-library-state.service';
import { TakeoffOrchestratorDataAccessStateService } from './module-services/takeoff-orchestrator-data-access-state.service';
import { TakeoffRecommendedFeatureStateService } from './module-services/takeoff-recommended-feature-state.service';
import { TermsStateService } from './module-services/terms-state.service';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { WbsStateApiService } from './module-services/wbs-state.service';
import { NavigationService } from './services/navigation.service';
import { stateSanitizer } from './stateSanitizer';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco.loader';


  const providers: (EnvironmentProviders | Provider) = [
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
    { provide: TakeoffFavoritesFeatureStateServiceInterface, useExisting: TakeoffFavoritesFeatureStateService },
    { provide: TakeoffEstimateAssembliesStateServiceInterface, useExisting: TakeoffEstimateAssembliesStateService },
    { provide: SummaryStateServiceInterface, useExisting: SummaryFeatureStateService },
    { provide: TakeoffHvacFeatureStateServiceInterface, useExisting: TakeoffHvacFeatureStateService },
    { provide: AssemblyTakeoffDataAccessStateServiceInterface, useExisting: AssemblyTakeoffDataAccessStateService },
    { provide: HcuiTakeoffLibraryFeatureStateService, useExisting: TakeoffLibraryStateService },
    { provide: LibraryTakeoffDataAccessStateService, useExisting: LibraryTakeoffStateService },
    { provide: HvacTakeoffDataAccessStateService, useExisting: HvacTakeoffStateService },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: LicenseStateServiceInterface, useExisting: LicenseStateService },
    { provide: GraphicalTakeoffStateServiceInterface, useExisting: GraphicalTakeoffStateService },
    { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: SharedAnnonationsDataAccessStateServiceInterface, useExisting: SharedAnnotationsDataAccessStateService },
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
        feature_mergeSplit: featureFlagsApi.getFlagStatus('TruEst_LC_MergeSplitAnnotations'),
        feature_multiPage: featureFlagsApi.getFlagStatus('TruEst_LC_MultiPageRuns'),
        feature_ai_takeoff: featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoff'),
        feature_ai_switches: computed(
          () => !disableAiFeatures() && featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoffSwitches')()
        ),
        feature_ai_scales: computed(
          () => !disableAiFeatures() && featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AutomateTakeoffScales')()
        ),
        feature_ai_symbol_suggestion: computed(
          () => !disableAiFeatures() && featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_AISymbolSuggestion')()
        ),
      };
    }),
    {
      provide: McaaFeatureStateServiceInterface,
      useExisting: McaaFeatureStateService,
    },
    {
      provide: WbsStateServiceInterface,
      useExisting: WbsStateApiService,
    },
    {
      provide: ProjectsDataAccessStateServiceInterface,
      useExisting: ProjectsDataAccessStateService,
    },
    {
      provide: ProjectsHcuiFeatureStateServiceInterface,
      useExisting: ProjectsFeatureStateService,
    },
    {
      provide: SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface,
      useExisting: SharedEstimatingGraphicalTakeoffDataAccessStateService,
    },
    {
      provide: HcuiSplitPrimaryDrawingFeatureStateServiceInterface,
      useExisting: HcuiSplitPrimaryDrawingFeatureStateService,
    },
    {
      provide: SharedAutocountFeatureStateServiceInterface,
      useExisting: SharedAutocountFeatureStateService,
    },
    {
      provide: layersStateServiceInterface,
      useExisting: LayersStateApiService,
    },
    {
      provide: ProjectSharedFeatureStateServiceInterface,
      useExisting: ProjectsSharedFeatureStateService,
    },
    {
      provide: DistributorManagementFeatureStateServiceInterface,
      useExisting: DistributorManagementFeatureStateService,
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
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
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
    { provide: BreadcrumbsStateServiceInterface, useExisting: BreadcrumbsApiStateService },
    { provide: FavoriteListsFeatureStateServiceInterface, useExisting: FavoriteListsFeatureStateService },
    {
      provide: SharedEstimatingContentProviderFavoriteListsFeatureStateServiceInterface,
      useExisting: SharedEstimatingContentProviderFavoriteListsFeatureStateService,
    },
    { provide: ItemLibraryFeatureStateServiceInterface, useExisting: ItemLibraryFeatureStateService },
    provideDrawingsConfig(() => {
      const featureFlagsApi = inject(FeatureFlagsApi);
      const store = inject(Store);
      const isScaleChangeEnabled = featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_ScaleChange);

      return {
        get handleScaleChange() {
          if (isScaleChangeEnabled()) {
            return (scale, drawingId, estimateId, multiplier) => {
              store.dispatch(
                handleScaleChangeRequested({
                  newScale: scale,
                  drawingId: drawingId,
                  estimateId: estimateId,
                  scaleMultiplier: multiplier,
                })
              );
            };
          } else {
            return undefined;
          }
        },
        showSpinnerDuringScaleChange: isScaleChangeEnabled()
      };
    }),
  ];
  if(env.environment.type === 'dev') {
    providers.push(provideStoreDevtools({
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
      connectInZone: true // If set to true, the connection is established within the Angular zone
    }));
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
    BrowserModule,
    HttpClientModule,
    DxPopoverModule,
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    DxTooltipModule,
    DxMenuModule,
    HcuiEstimatesFeatureModule,
    HcuiContentProvidersFeatureModule,
    SharedDrawingsDataAccessModule,
    SharedGraphicalTakeoffSettingsDataAccessModule,
    SharedContentProviderTopazDiscoveryDataAccessModule,
    HcuiCloseoutDataAccessModule,
    HcuiCloseoutFeatureModule,
    HcuiContentProvidersTopazComponentDataAccessModule.forRoot(topazDataAccessConfig),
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
      DrawingsEffects,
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
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedEstimatingAttachmentsFeatureModule.forRoot(attachmentsConfig),
    SharedContentDistributorManagementFeatureModule,
    SharedLegacyUiModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedContentProviderTopazAssembliesDataAccessModule,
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
    CtuiContentProvidersFeatureModule,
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

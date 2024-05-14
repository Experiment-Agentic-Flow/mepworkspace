import { DragDropModule } from '@angular/cdk/drag-drop';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import {
  CtuiContentProvidersFeatureModule,
  StateService as HcuiDiscoveryNAElecticalContentProviderStateServiceInterface,
} from '@hcworkspace/ctui/content-providers/feature';
import { HcuiApplicationSettingsDataAccessModule } from '@hcworkspace/hcui/application-settings/data-access';
import { HcuiCloseoutDataAccessModule } from '@hcworkspace/hcui/closeout/data-access';
import {
  CloseoutStateService as CloseoutStateServiceInterface,
  HcuiCloseoutFeatureModule,
} from '@hcworkspace/hcui/closeout/feature';
import { HcuiContentProviderBuildingDataDataAccessModule } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { HcuiContentProviderBuildingDataFeatureModule } from '@hcworkspace/hcui/content-provider/building-data/feature';
import {
  StateService as ContentProvidersMyContentDataAccessStateServiceInterface,
  HcuiContentProviderItemLibraryDataAccessModule,
} from '@hcworkspace/hcui/content-provider/item-library/data-access';
import {
  ContentProviderItemLibraryFeatureStateService,
  HcuiContentProviderItemLibraryFeatureModule,
} from '@hcworkspace/hcui/content-provider/item-library/feature';
import {
  StateService as ContentProvidersStateServiceInterface,
  HcuiContentProvidersFeatureModule,
} from '@hcworkspace/hcui/content-providers/feature';
import { HcuiContentProvidersTopazComponentDataAccessModule } from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import {
  StateService as EstimateExportStateService,
  HcuiEstimateExportDataAccessModule,
} from '@hcworkspace/hcui/estimate-export/data-access';
import { HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import {
  StateService as EstimatesStateServiceInterface,
  HcuiEstimatesFeatureModule,
} from '@hcworkspace/hcui/estimates/feature';
import { HcuiItemManagerDataAccessModule } from '@hcworkspace/hcui/item-manager/data-access';
import {
  HcuiItemManagerFeatureModule,
  StateService as ItemManagerStateServiceInterface,
} from '@hcworkspace/hcui/item-manager/feature';
import {
  HcuiMcaaFeatureModule,
  StateService as McaaFeatureStateServiceInterface,
} from '@hcworkspace/hcui/mcaa/feature';
import { HcuiProjectsDataAccessModule } from '@hcworkspace/hcui/projects/data-access';
import {
  HcuiProjectsFeatureModule,
  StateService as ProjectsHcuiFeatureStateServiceInterface,
} from '@hcworkspace/hcui/projects/feature';
import {
  BreadcrumbsStateService as BreadcrumbsStateServiceInterface,
  HcuiSharedUtilBreadcrumbsModule,
} from '@hcworkspace/hcui/shared/util/breadcrumbs';
import {
  HcuiSplitPrimaryDrawingFeatureModule,
  PrimaryDrawingStateService as HcuiSplitPrimaryDrawingFeatureStateServiceInterface,
} from '@hcworkspace/hcui/split-primary-drawing/feature';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { StateService as AutomaticFittingsDataAccessStateServiceInterface } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { StateService as TakeoffCustomItemsDataAccessStateServiceInterface } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { StateService as TakeoffCustomItemsStateServiceInterface } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { StateService as TakeoffEstimateAssembliesDataAccessStateServiceInterface } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { StateService as TakeoffEstimateAssembliesStateServiceInterface } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { TakeoffFavoritesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { HvacTakeoffDataAccessStateService } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { TakeoffHvacFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { LibraryTakeoffDataAccessStateService } from '@hcworkspace/hcui/takeoff/library/data-access';
import { HcuiTakeoffLibraryFeatureStateService } from '@hcworkspace/hcui/takeoff/library/feature';
import { TakeoffRecommendedFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/recommended/feature';
import { StateService as SummaryStateServiceInterface } from '@hcworkspace/hcui/takeoff/summary/data-access';
import {
  HcuiWbsDataAccessModule,
  WbsStateService as WbsStateServiceInterface,
} from '@hcworkspace/hcui/wbs/data-access';
import {
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedContactsFeatureModule } from '@hcworkspace/shared-platform-mep-contacts-feature';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import {
  StateService as AppSettingsDataAccessStateServiceInterface,
  SharedApplicationSettingsDataAccessModule,
} from '@hcworkspace/shared/application-settings/data-access';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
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
import { StateService as SharedCanvasFrameworkFeatureStateServiceInterface } from '@hcworkspace/shared/canvas-framework/feature';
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
import {
  StateService as AttachmentsStateServiceInterface,
  SharedEstimatingAttachmentsFeatureModule,
} from '@hcworkspace/shared/estimating/attachments/feature';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/autocount/feature';
import {
  SharedEstimatingContentProviderFavoriteListsFeatureModule,
  StateService as SharedEstimatingContentProviderFavoriteListsFeatureStateServiceInterface,
} from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { SharedEstimatingContentProviderItemLibraryFeatureModule } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { SharedEstimatingContentProviderTopazAssembliesFeatureModule } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { SharedEstimatingContentProviderTopazComponentFeatureModule } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { CustomAssembliesApiService, SharedAssembliesDataAccessModule} from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies-new/api';
import {
  AssembliesComponent, AssemblyBuilderComponent, AssemblyBuilderGuard,
  StateService as SharedAssembliesStateServiceInterface,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/feature';
import {
  AssetManagerConfig as AssetManagerConfigOld,
  SharedAssembliesDataAccessModule as SharedAssembliesDataAccessModuleOld,
  StateService as SharedAssembliesDataAccessStateServiceInterfaceOld,
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssembliesComponent as AssembliesComponentOld,
  AssembliesGuard as AssembliesGuardOld,
  AssemblyBuilderComponent as AssemblyBuilderComponentOld,
  StateService as SharedAssembliesStateServiceInterfaceOld,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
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
  DrawingsNavigationService,
  StateService as SharedDrawingsStateServiceInterface,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesConfig } from '@hcworkspace/shared/estimating/estimates/data-access';
import {
  StateService as FavoriteListsFeatureStateServiceInterface,
  SharedEstimatingFavoriteListsFeatureModule,
} from '@hcworkspace/shared/estimating/favorite-lists/feature';
import { StateService as GraphicalTakeoffSettingsStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-feature';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  StateService as ItemLibraryFeatureStateServiceInterface,
  SharedEstimatingItemLibraryFeatureModule,
} from '@hcworkspace/shared/estimating/item-library/feature';
import {
  StateService as SharedEstimatingSymbolPointsDataAccessStateServiceInterface,
  SharedSymbolPointsDataAccessModule,
} from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { StateService as SharedEstimatingSymbolPointsFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { SharedEstimatingUtilitiesRegionsIndustriesModule } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { SharedLegacyIpaddressModule } from '@hcworkspace/shared/legacy/ipaddress';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import {
  SharedLegacyUtilsCommonModule,
  StateService as UtilsCommonStateServiceInterface,
} from '@hcworkspace/shared/legacy/utils-common';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import {
  ProjectsConfig,
  ProjectsStateService as ProjectsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/platform/projects/data-access';
import { StateService as ProjectSharedFeatureStateServiceInterface } from '@hcworkspace/shared/platform/projects/feature';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { StateService as EstimateTakeoffDataAccessStateServiceInterface } from '@hcworkspace/takeoff/estimate/data-access';
import {
  StateService as EstimateTakeoffStateServiceInterface,
  HcuiTakeoffEstimateFeatureModule,
} from '@hcworkspace/takeoff/estimate/feature';
import { StateService as GraphicalTakeoffStateServiceInterface } from '@hcworkspace/takeoff/graphical/data-access';
import {
  HcuiTakeoffOrchestratorDataAccessModule,
  TakeoffOrchestratorDataAccessStateServiceInterface,
} from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoModule, provideTransloco } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { AssetManager } from '@trimble-creator/assembly';
import { DxMenuModule, DxPopoverModule, DxTooltipModule } from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import * as env from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { OrchestrationFacade } from './+state/orchestration.facade';
import * as fromOrchestration from './+state/orchestration.reducer';
import { SplitPrimaryDrawingLinkUnlinkOrchestratorEffects } from './+state/split-window-orchestration/split-primary-drawing/split-primary-drawing-link-unlink.orchestrator.effects';
import { SplitPrimaryDrawingTakeoffOrchestratorEffects } from './+state/split-window-orchestration/split-primary-drawing/split-primary-drawing-takeoff.orchestrator.effects';
import { SplitPrimaryDrawingUpdateOrchestratorEffects } from './+state/split-window-orchestration/split-primary-drawing/split-primary-drawing-update.orchestrator.effects';
import { SplitWindowAuditTrailOrchestratorEffects } from './+state/split-window-orchestration/split-window-audit-trail.orchestrator.effects';
import { SplitWindowDeleteOrchestratorEffects } from './+state/split-window-orchestration/split-window-delete.orchestrator.effects';
import { SplitWindowTakeoffAutomaticFittingsOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff-automatic-fittings.orchestrator.effects';
import { SplitWindowTakeoffLinkUnlinkOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff/split-window-takeoff-link-unlink.orchestrator.effects';
import { SplitWindowTakeOffOrchestratorEffects } from './+state/split-window-orchestration/split-window-takeoff/split-window-takeoff.orchestrator.effects';
import { SplitWindowUpdateOrchestratorEffects } from './+state/split-window-orchestration/split-window-update.orchestrator.effect';
import { TakeoffWorkflowsOrchestrationEffects } from './+state/takeoff-orchestration/takeoff-workflows.orchestration.effects';
import { ApierrorComponent } from './apierror/apierror.component';
import { AppEndpointModule } from './app-endpoint.module';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { McaaUserSettingComponent } from './mcaa-user-setting/mcaa-user-setting.component';
import { MenuConfigFactory } from './menu/menu-config-factory';
import { annotationsConfig } from './module-configs/annotations.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { assembliesDataAccessConfig } from './module-configs/assemblies-data-access.config';
import { assembliesConfigOld } from './module-configs/assemblies.config';
import { assemblyLibraryDataAccessConfig } from './module-configs/assembly-library-data-access.config';
import { attachmentsConfig } from './module-configs/attachments.config';
import { buildingDataDataAccessConfig } from './module-configs/building-data-data-access.config';
import { discoveryDataAccessConfig } from './module-configs/discovery-data-access.config';
import { estimatesConfig } from './module-configs/estimates.config';
import { ipAddressConfig } from './module-configs/ipaddressConfig';
import { itemManagerFeatureConfig } from './module-configs/item-manager-feature.config';
import { itemManagerConfig } from './module-configs/item-manager.config';
import { layersConfig } from './module-configs/layers.config';
import { loggerConfig } from './module-configs/logger.config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepEmailConfig } from './module-configs/mep-email.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { myContentDataAccessConfig } from './module-configs/my-content-data-access.config';
import { navigationConfig } from './module-configs/navigation.config';
import { projectsConfig } from './module-configs/projects.config';
import { scalesConfig } from './module-configs/scales.config';
import { topazDataAccessConfig } from './module-configs/topaz-data-access.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import { ApplicationSettingsApiService } from './module-services/application-settings-state.service';
import {  AssembliesDataAccessStateServiceOld } from './module-services/assemblies-data-access-state.service';
import { AssembliesStateService, AssembliesStateServiceOld } from './module-services/assemblies-state.service';
import { AssemblyTakeoffDataAccessStateService } from './module-services/assembly-takeoff-data-access-state.service';
import { TakeoffAssembliesFeatureStateService } from './module-services/assembly-takeoff-feature-state.service';
import { AttachmentsStateService } from './module-services/attachments-state.service';
import { AutomaticFittingsDataAccessStateService } from './module-services/automatic-fittings-data-access-state.service';
import { CloseoutStateApiService } from './module-services/closeout-state.service';
import { ContentProviderItemLibraryStateService } from './module-services/content-provider-item-library-feature-state.service';
import { ContentProvidersMyContentDataAccessStateService } from './module-services/content-providers-my-content-data-access-state.service';
import { ContentProvidersStateService } from './module-services/content-providers-state.service';
import { DistributorManagementFeatureStateService } from './module-services/distributor-management-feature-state.service';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { EstimateExportStateService as EstimateExportStateServiceInterface } from './module-services/estimate-export-state.service';
import { EstimateTakeoffDataAccessStateService } from './module-services/estimate-takeoff-data-access-state.service';
import { EstimateTakeoffStateService } from './module-services/estimate-takeoff-state.service';
import { EstimatesStateService } from './module-services/estimates-state.service';
import { FavoriteListsFeatureStateService } from './module-services/favorite-lists-feature-state.service';
import { GraphicalTakeoffStateService } from './module-services/graphical-takeoff-state.service';
import { HcuiDiscoveryNAStateService } from './module-services/hcui-discovery-na-state.service';
import { BreadcrumbsApiStateService } from './module-services/hcui-shared-util-breadcrumbs-state.service';
import { HcuiSplitPrimaryDrawingFeatureStateService } from './module-services/hcui-split-primary-drawing-feature-state.service';
import { HvacTakeoffStateService } from './module-services/hvac-takeoff-state.service';
import { ItemLibraryFeatureStateService } from './module-services/item-library-feature-state.service';
import { ItemManagerStateService } from './module-services/item-manager-state.service';
import { LayersStateApiService } from './module-services/layers-state.service';
import { LibraryTakeoffStateService } from './module-services/library-takeoff-state.service';
import { LicenseStateService } from './module-services/license-state.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { McaaFeatureStateService } from './module-services/mcaa-feature-state.service';
import { MepFeatureApiService } from './module-services/mep-feature-api.service';
import { MepFeatureAuthService } from './module-services/mep-feature-auth.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { ProjectsDataAccessStateService } from './module-services/projects-data-access-state.service';
import { ProjectsFeatureStateService } from './module-services/projects-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { SharedCanvasFrameworkFeatureStateService } from './module-services/shared-canvas-framework-feature-state.service';
import { SharedContentPricingStateService } from './module-services/shared-content-pricing-state.service';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { SharedEstimatingContentProviderFavoriteListsFeatureStateService } from './module-services/shared-estimating-content-provider-favorite-lists-feature-state.service';
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './module-services/shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-feature-state.service';
import { SharedEstimatingSymbolPointsDataAccessStateService } from './module-services/shared-estimating-symbol-points-data-access-state.service';
import { SharedEstimatingSymbolPointsFeatureStateService } from './module-services/shared-estimating-symbol-points-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './module-services/shared-graphical-takeoff-settings-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { ProjectsSharedFeatureStateService } from './module-services/shared-projects-state.service';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { SharedStylesFeatureStateService } from './module-services/shared-styles-feature-state.service';
import { SummaryFeatureStateService } from './module-services/summary-feature-state.service';
import { TakeoffCustomItemsDataAccessStateService } from './module-services/takeoff-custom-items-data-access-state.service';
import { TakeoffCustomItemsStateService } from './module-services/takeoff-custom-items-state.service';
import { TakeoffEstimateAssembliesDataAccessStateService } from './module-services/takeoff-estimate-assemblies-data-access-state.service';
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
import { HttpinterceptService } from './services/httpintercept.service';
import { NavigationService } from './services/navigation.service';
import { stateSanitizer } from './stateSanitizer';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco.loader';
import { StateService as WorkbenchAssembliesFeatureInterface } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { WorkbenchAssembliesFeatureStateService } from './module-services/workbench-assemblies-feature-state.service';
import { StateService as AssemblyLibraryDataAccessInterface } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { AssemblyLibraryDataAccessStateService } from './module-services/assembly-library-data-access-state.service';

@NgModule({
  declarations: [ApierrorComponent, McaaUserSettingComponent, AppComponent],
  providers: [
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
    { provide: TakeoffFavoritesFeatureStateServiceInterface, useExisting: TakeoffFavoritesFeatureStateService },
    { provide: TakeoffEstimateAssembliesStateServiceInterface, useExisting: TakeoffEstimateAssembliesStateService },
    { provide: ContentProviderItemLibraryFeatureStateService, useExisting: ContentProviderItemLibraryStateService },
    { provide: SummaryStateServiceInterface, useExisting: SummaryFeatureStateService },
    { provide: DrawingsDataAccessStateServiceInterface, useExisting: DrawingsDataAccessStateService },
    { provide: ContentProvidersStateServiceInterface, useExisting: ContentProvidersStateService },
    {
      provide: ContentProvidersMyContentDataAccessStateServiceInterface,
      useExisting: ContentProvidersMyContentDataAccessStateService,
    },
    { provide: EstimatesStateServiceInterface, useExisting: EstimatesStateService },
    { provide: TakeoffHvacFeatureStateServiceInterface, useExisting: TakeoffHvacFeatureStateService },
    { provide: TakeoffAssembliesFeatureStateServiceInterface, useExisting: TakeoffAssembliesFeatureStateService },
    { provide: AssemblyTakeoffDataAccessStateServiceInterface, useExisting: AssemblyTakeoffDataAccessStateService },
    { provide: HcuiTakeoffLibraryFeatureStateService, useExisting: TakeoffLibraryStateService },
    { provide: LibraryTakeoffDataAccessStateService, useExisting: LibraryTakeoffStateService },
    { provide: HvacTakeoffDataAccessStateService, useExisting: HvacTakeoffStateService },
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsApiService },
    { provide: AppSettingsDataAccessStateServiceInterface, useExisting: ApplicationSettingsDataAccessStateService },
    { provide: ItemManagerStateServiceInterface, useExisting: ItemManagerStateService },
    { provide: EstimateTakeoffStateServiceInterface, useExisting: EstimateTakeoffStateService },
    { provide: EstimateTakeoffDataAccessStateServiceInterface, useExisting: EstimateTakeoffDataAccessStateService },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: LicenseStateServiceInterface, useExisting: LicenseStateService },
    { provide: CloseoutStateServiceInterface, useExisting: CloseoutStateApiService },
    { provide: GraphicalTakeoffStateServiceInterface, useExisting: GraphicalTakeoffStateService },
    { provide: MepFeatureApi, useExisting: MepFeatureApiService },
    { provide: MepFeatureAuthApi, useExisting: MepFeatureAuthService },
    { provide: EstimateExportStateService, useExisting: EstimateExportStateServiceInterface },
    { provide: SharedDrawingsStateServiceInterface, useExisting: SharedDrawingsStateService },
    { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: SharedAnnonationsDataAccessStateServiceInterface, useExisting: SharedAnnotationsDataAccessStateService },
    { provide: GraphicalTakeoffSettingsStateServiceInterface, useExisting: SharedGraphicalTakeoffSettingsStateService },
    { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
    { provide: SharedStylesFeatureStateServiceInterface, useExisting: SharedStylesFeatureStateService },
    { provide: SharedScalesStateServiceInterface, useExisting: SharedScalesStateService },
    { provide: SharedContentPricingStateServiceInterface, useExisting: SharedContentPricingStateService },
    { provide: AttachmentsStateServiceInterface, useExisting: AttachmentsStateService },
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
      useClass: HttpinterceptService,
      multi: true,
    },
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
      provide: SharedCanvasFrameworkFeatureStateServiceInterface,
      useExisting: SharedCanvasFrameworkFeatureStateService,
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
      provide: MepEmailConfig,
      useValue: mepEmailConfig,
    },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    { provide: AutomaticFittingsDataAccessStateServiceInterface, useExisting: AutomaticFittingsDataAccessStateService },
    OrchestrationFacade,
    MenuConfigFactory,
    { provide: SharedAssembliesStateServiceInterfaceOld, useExisting: AssembliesStateServiceOld },
    { provide: SharedAssembliesStateServiceInterface, useExisting: AssembliesStateService },
    { provide: SharedAssembliesDataAccessStateServiceInterfaceOld, useExisting: AssembliesDataAccessStateServiceOld },
    { provide: CustomAssembliesApi, useExisting: CustomAssembliesApiService },
    {
      provide: AssetManagerConfigOld,
      useFactory: () => new AssetManager(env.environment.assetsURI, env.environment.topazDiscoveryURI),
    },
    { provide: HcuiDiscoveryNAElecticalContentProviderStateServiceInterface, useExisting: HcuiDiscoveryNAStateService },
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
    {
      provide: TakeoffEstimateAssembliesDataAccessStateServiceInterface,
      useExisting: TakeoffEstimateAssembliesDataAccessStateService,
    },
    { provide: TakeoffRecommendedFeatureStateServiceInterface, useExisting: TakeoffRecommendedFeatureStateService },
    { provide: TakeoffCustomItemsStateServiceInterface, useExisting: TakeoffCustomItemsStateService },
    { provide: BreadcrumbsStateServiceInterface, useExisting: BreadcrumbsApiStateService },
    { provide: FavoriteListsFeatureStateServiceInterface, useExisting: FavoriteListsFeatureStateService },
    {
      provide: SharedEstimatingContentProviderFavoriteListsFeatureStateServiceInterface,
      useExisting: SharedEstimatingContentProviderFavoriteListsFeatureStateService,
    },
    AssembliesGuardOld,
    AssemblyBuilderGuard,
    {
      provide: SharedEstimatingSymbolPointsDataAccessStateServiceInterface,
      useExisting: SharedEstimatingSymbolPointsDataAccessStateService,
    },
    {
      provide: SharedEstimatingSymbolPointsFeatureStateServiceInterface,
      useExisting: SharedEstimatingSymbolPointsFeatureStateService,
    },
    { provide: ItemLibraryFeatureStateServiceInterface, useExisting: ItemLibraryFeatureStateService },
    { provide: WorkbenchAssembliesFeatureInterface, useExisting: WorkbenchAssembliesFeatureStateService },
    { provide: AssemblyLibraryDataAccessInterface, useExisting: AssemblyLibraryDataAccessStateService },
  ],
  imports: [
    AppEndpointModule,
    SharedEstimatingContentProviderTopazComponentFeatureModule,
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
    HcuiItemManagerDataAccessModule.forRoot(itemManagerConfig),
    HcuiItemManagerFeatureModule.forRoot(itemManagerFeatureConfig),
    SharedContentProviderTopazDiscoveryDataAccessModule.forRoot(discoveryDataAccessConfig),
    HcuiContentProviderItemLibraryDataAccessModule.forRoot(myContentDataAccessConfig),
    HcuiContentProviderBuildingDataDataAccessModule.forRoot(buildingDataDataAccessConfig),
    HcuiContentProviderBuildingDataFeatureModule,
    HcuiContentProviderItemLibraryFeatureModule,
    HcuiCloseoutDataAccessModule,
    HcuiCloseoutFeatureModule,
    HcuiContentProvidersTopazComponentDataAccessModule.forRoot(topazDataAccessConfig),
    HcuiEstimatesDataAccessModule,
    HcuiProjectsDataAccessModule,
    SharedLegacyUiCommonModule,
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    SharedLegacyIpaddressModule.forRoot(ipAddressConfig),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: env.environment.type === 'dev',
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([
      OrchestrationEffects,
      TakeoffWorkflowsOrchestrationEffects,
      LoginOrchestrationEffects,
      MepAuthenticateEffects,
      SplitWindowDeleteOrchestratorEffects,
      SplitWindowTakeoffLinkUnlinkOrchestratorEffects,
      SplitPrimaryDrawingLinkUnlinkOrchestratorEffects,
      SplitWindowTakeOffOrchestratorEffects,
      SplitPrimaryDrawingTakeoffOrchestratorEffects,
      SplitWindowUpdateOrchestratorEffects,
      SplitPrimaryDrawingUpdateOrchestratorEffects,
      SplitWindowTakeoffAutomaticFittingsOrchestratorEffects,
      SplitWindowAuditTrailOrchestratorEffects,
    ]),
    SharedPlatformGainsightUtilModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig),
    StoreRouterConnectingModule.forRoot(),
    !env.environment.production ? StoreDevtoolsModule.instrument({ stateSanitizer: stateSanitizer , connectInZone: true}) : [],
    AppRoutingModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DragDropModule,
    SharedContactsFeatureModule,
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    HcuiApplicationSettingsDataAccessModule,
    HcuiTakeoffEstimateFeatureModule,
    SharedTermsOfServiceDataAccessModule,
    FeatureToggleModule,
    HcuiMcaaFeatureModule,
    HcuiWbsDataAccessModule,
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedViewsDataAccessModule.forRoot(viewsConfig),
    HcuiEstimateExportDataAccessModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedAutocountDataAccessModule,
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    SharedSymbolPointsDataAccessModule,
    SharedEstimatingAttachmentsFeatureModule.forRoot(attachmentsConfig),
    SharedContentDistributorManagementFeatureModule,
    SharedLegacyUiModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedContentProviderTopazAssembliesDataAccessModule.forRoot(assembliesDataAccessConfig),
    SharedContentProviderAssemblyLibraryAssembliesDataAccessModule.forRoot(assemblyLibraryDataAccessConfig),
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
    AssembliesComponentOld,
    AssembliesComponent,
    AssemblyBuilderComponentOld,
    AssemblyBuilderComponent,
    SharedAssembliesDataAccessModuleOld.forRoot(assembliesConfigOld),
    SharedAssembliesDataAccessModule,
    CtuiContentProvidersFeatureModule,
    SharedEstimatingContentProviderTopazAssembliesFeatureModule,
    HcuiSharedUtilBreadcrumbsModule,
    SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule,
    SharedEstimatingFavoriteListsFeatureModule,
    SharedEstimatingUtilitiesRegionsIndustriesModule,
    HcuiEstimatesDataAccessModule,
    HcuiSplitPrimaryDrawingFeatureModule,
    SharedEstimatingContentProviderFavoriteListsFeatureModule,
    SharedEstimatingItemLibraryFeatureModule,
    SharedEstimatingContentProviderItemLibraryFeatureModule,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
  constructor() { }
}

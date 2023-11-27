import { DragDropModule } from '@angular/cdk/drag-drop';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { HcuiApplicationSettingsDataAccessModule } from '@hcworkspace/hcui/application-settings/data-access';
import { HcuiCloseoutDataAccessModule } from '@hcworkspace/hcui/closeout/data-access';
import {
  CloseoutStateService as CloseoutStateServiceInterface,
  HcuiCloseoutFeatureModule,
} from '@hcworkspace/hcui/closeout/feature';
import {
  StateService as ContentProvidersMyContentDataAccessStateServiceInterface,
  HcuiContentProviderItemLibraryDataAccessModule,
} from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { StateService as ContentProvidersStateServiceInterface } from '@hcworkspace/hcui/content-providers/feature';
import {
  StateService as EstimateExportStateService,
  HcuiEstimateExportDataAccessModule,
} from '@hcworkspace/hcui/estimate-export/data-access';
import { HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import {
  StateService as EstimatesStateServiceInterface,
  HcuiEstimatesFeatureModule,
} from '@hcworkspace/hcui/estimates/feature';
import {
  StateService as ContentDataStateServiceInterface,
  HcuiLegacyContentDataModule,
} from '@hcworkspace/hcui/legacy/content-data';
import {
  StateService as AppSettingsDataAccessStateServiceInterface,
  SharedApplicationSettingsDataAccessModule,
} from '@hcworkspace/shared/application-settings/data-access';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
import { StateService as AttachmentsStateServiceInterface } from '@hcworkspace/shared/estimating/attachments/feature';
import {
  StateService as EstimateTakeoffDataAccessStateServiceInterface,
  HcuiTakeoffEstimateDataAccessModule,
} from '@hcworkspace/takeoff/estimate/data-access';
import {
  StateService as EstimateTakeoffStateServiceInterface,
  HcuiTakeoffEstimateFeatureModule,
} from '@hcworkspace/takeoff/estimate/feature';
import { customItemsConfig } from './module-configs/custom-items.config';
import { itemManagerFeatureConfig } from './module-configs/item-manager-feature.config';
import { estimateAssembliesConfig } from './module-configs/estimate-assemblies.config';

import {
  CtuiContentProvidersFeatureModule,
  StateService as HcuiDiscoveryNAElecticalContentProviderStateServiceInterface,
} from '@hcworkspace/ctui/content-providers/feature';
import { HcuiContentProviderBuildingDataDataAccessModule } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { HcuiContentProviderBuildingDataFeatureModule } from '@hcworkspace/hcui/content-provider/building-data/feature';
import {
  ContentProviderItemLibraryFeatureStateService,
  HcuiContentProviderItemLibraryFeatureModule,
} from '@hcworkspace/hcui/content-provider/item-library/feature';
import {
  StateService as LuckinsDataAccessStateServiceInterface,
  SharedContentProvidersLuckinsDataAccessModule,
} from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { HcuiContentProviderLuckinsFeatureModule } from '@hcworkspace/hcui/content-provider/luckins/feature';
import { HcuiContentProvidersFeatureModule } from '@hcworkspace/hcui/content-providers/feature';
import { HcuiContentProvidersTopazComponentDataAccessModule } from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import {
  HcuiItemManagerDataAccessModule,
  StateService as ItemManagerDataAccessStateServiceInterface,
} from '@hcworkspace/hcui/item-manager/data-access';
import {
  HcuiItemManagerFeatureModule,
  StateService as ItemManagerStateServiceInterface,
} from '@hcworkspace/hcui/item-manager/feature';
import { HcuiLegacyLuckinsModule } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { HcuiMcaaDataAccessModule } from '@hcworkspace/hcui/mcaa/data-access';
import {
  HcuiMcaaFeatureModule,
  StateService as McaaFeatureStateServiceInterface,
} from '@hcworkspace/hcui/mcaa/feature';
import { HcuiProjectsDataAccessModule } from '@hcworkspace/hcui/projects/data-access';
import {
  HcuiProjectsFeatureModule,
  StateService as ProjectsHcuiFeatureStateServiceInterface,
} from '@hcworkspace/hcui/projects/feature';
import { HcuiSharedFeatureModule } from '@hcworkspace/hcui/shared/feature';
import {
  BreadcrumbsStateService as BreadcrumbsStateServiceInterface,
  HcuiSharedUtilBreadcrumbsModule,
} from '@hcworkspace/hcui/shared/util/breadcrumbs';
import {
  HcuiSplitPrimaryDrawingFeatureModule,
  PrimaryDrawingStateService as HcuiSplitPrimaryDrawingFeatureStateServiceInterface,
} from '@hcworkspace/hcui/split-primary-drawing/feature';
import {
  HcuiSummaryDataAccessModule,
  StateService as SummaryStateServiceInterface,
} from '@hcworkspace/hcui/summary/data-access';
import {
  AssemblyTakeoffDataAccessStateServiceInterface,
  HcuiTakeoffAssembliesDataAccessModule,
} from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import {
  StateService as AutomaticFittingsDataAccessStateServiceInterface,
  HcuiAutomaticFittingsDataAccessModule,
} from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { StateService as AutomaticFittingsFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import {
  HcuiTakeoffCustomItemsDataAccessModule,
  StateService as TakeoffCustomItemsDataAccessStateServiceInterface,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import {
  HcuiTakeoffEstimateAssembliesDataAccessModule,
  StateService as TakeoffEstimateAssembliesDataAccessStateServiceInterface,
} from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { StateService as TakeoffCustomItemsStateServiceInterface } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { StateService as TakeoffEstimateAssembliesStateServiceInterface } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { TakeoffFavoritesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { HvacTakeoffDataAccessStateService } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { TakeoffHvacFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { LibraryTakeoffDataAccessStateService } from '@hcworkspace/hcui/takeoff/library/data-access';
import { HcuiTakeoffLibraryFeatureStateService } from '@hcworkspace/hcui/takeoff/library/feature';
import {
  HcuiWbsDataAccessModule,
  WbsStateService as WbsStateServiceInterface,
} from '@hcworkspace/hcui/wbs/data-access';
import {
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedContactsDataAccessModule } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { SharedContactsFeatureModule } from '@hcworkspace/shared-platform-mep-contacts-feature';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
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
  ContractorIntegrationConfig,
  RelationshipManagerConfig,
  SharedContentDistributorManagementDataAccessModule,
} from '@hcworkspace/shared/content/distributor/management/data-access';
import {
  StateService as DistributorManagementFeatureStateServiceInterface,
  SharedContentDistributorManagementFeatureModule,
} from '@hcworkspace/shared/content/distributor/management/feature';
import { SharedContentDistributorPricingDataAccessModule } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import {
  SharedContentDistributorPricingFeatureModule,
  StateService as SharedContentPricingStateServiceInterface,
} from '@hcworkspace/shared/content/distributor/pricing/feature';
import { SharedContentListManagementDataAccessModule } from '@hcworkspace/shared/content/list-management/data-access';
import { SharedContentProviderAssemblyLibraryAssembliesDataAccessModule } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { SharedContentProviderTopazAssembliesDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import {
  SharedLayersDataAccessModule,
  LayersStateService as layersStateServiceInterface,
} from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SharedStylesDataAccessModule } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { StateService as SharedStylesFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import {
  StateService as SharedAnnonationsDataAccessStateServiceInterface,
  SharedAnnotationsDataAccessModule,
} from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService as SharedAnnotationsStateServiceInterface } from '@hcworkspace/shared/estimating/annotations/feature';
import { SharedEstimatingAttachmentsFeatureModule } from '@hcworkspace/shared/estimating/attachments/feature';
import { SharedEstimatingAutoRenameDataAccessModule } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { StateService as AutoRenameFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/autocount/feature';
import { SharedEstimatingContentProviderTopazAssembliesFeatureModule } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { SharedEstimatingContentProviderTopazComponentFeatureModule } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { SharedEstimatingContentProviderFavoriteListsFeatureModule } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import {
  AssetManagerConfig,
  SharedAssembliesDataAccessModule,
  StateService as SharedAssembliesDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesComponent, AssembliesGuard, AssemblyBuilderComponent, StateService as SharedAssembliesStateServiceInterface } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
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
import { SharedEstimatingFavoriteListsDataAccessModule } from '@hcworkspace/shared/estimating/favorite-lists/data-access';
import {
  StateService as FavoriteListsFeatureStateServiceInterface,
  SharedEstimatingFavoriteListsFeatureModule,
} from '@hcworkspace/shared/estimating/favorite-lists/feature';
import { StateService as GraphicalTakeoffSettingsStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-feature';
import { StateService as SharedEstimatingGraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService as SharedGraphicalTakeoffFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SharedEstimatingUtilitiesRegionsIndustriesModule } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { SharedLegacyIpaddressModule } from '@hcworkspace/shared/legacy/ipaddress';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import {
  SharedLegacyUtilsCommonModule,
  StateService as UtilsCommonStateServiceInterface,
} from '@hcworkspace/shared/legacy/utils-common';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import {
  ProfilesConfig,
  ProjectsConfig,
  ProjectsStateService as ProjectsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/platform/projects/data-access';
import { StateService as ProjectSharedFeatureStateServiceInterface } from '@hcworkspace/shared/platform/projects/feature';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/platform/user-settings-data-access';
import { StateService as GraphicalTakeoffStateServiceInterface } from '@hcworkspace/takeoff/graphical/data-access';
import {
  HcuiTakeoffOrchestratorDataAccessModule,
  TakeoffOrchestratorDataAccessStateServiceInterface,
} from '@hcworkspace/takeoff/orchestrator/data-access';
import { TRANSLOCO_CONFIG, TranslocoConfig, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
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
import { TakeoffWorkflowsOrchestrationEffects } from './+state/takeoff-orchestration/takeoff-workflows.orchestration.effects';
import { ApierrorComponent } from './apierror/apierror.component';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { McaaUserSettingComponent } from './mcaa-user-setting/mcaa-user-setting.component';
import { MenuConfigFactory } from './menu/menu-config-factory';
import { annotationsConfig } from './module-configs/annotations.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { assembliesDataAccessConfig } from './module-configs/assemblies-data-access.config';
import { assembliesConfig } from './module-configs/assemblies.config';
import { assemblyLibraryDataAccessConfig } from './module-configs/assembly-library-data-access.config';
import { attachmentsConfig } from './module-configs/attachments.config';
import { autoRenameConfig } from './module-configs/auto-rename-data-access.config';
import { autoFittingsConfig } from './module-configs/automatic-fittings.config';
import { buildingDataDataAccessConfig } from './module-configs/building-data-data-access.config';
import { closeoutConfig } from './module-configs/closeout.config';
import { contactsConfig } from './module-configs/contacts.config';
import { contentDataConfig } from './module-configs/content-data.config';
import { contentListManagementConfig } from './module-configs/content-list-management-data-access.config';
import { contractorIntegrationConfig } from './module-configs/contractor-integration.config';
import { relationshipManagerConfig } from './module-configs/realtionship-manager.config';
import { copyJobOrchestratorConfig } from './module-configs/copyjob-orchestrator.config';
import { discoveryDataAccessConfig } from './module-configs/discovery-data-access.config';
import { distributorManagementConfig } from './module-configs/distributor-management.config';
import { distributorPricingDataAccessConfig } from './module-configs/distributor-pricing-data-access.config';
import { drawingsConfig } from './module-configs/drawings-data-access-config';
import { estimateTakeoffConfig } from './module-configs/estimate-takeoff.config';
import { estimatesConfig } from './module-configs/estimates.config';
import { gainsightConfig } from './module-configs/gainsight.config';
import { ipAddressConfig } from './module-configs/ipaddressConfig';
import { itemManagerConfig } from './module-configs/item-manager.config';
import { layersConfig } from './module-configs/layers.config';
import { loggerConfig } from './module-configs/logger.config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { luckinsDataAccessConfig } from './module-configs/luckins-data-access.config';
import { luckinsConfig } from './module-configs/luckins.config';
import { mcaaDataAccessConfig } from './module-configs/mcaa-data-access.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepEmailConfig } from './module-configs/mep-email.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { myContentDataAccessConfig } from './module-configs/my-content-data-access.config';
import { navigationConfig } from './module-configs/navigation.config';
import { patternConfig } from './module-configs/pattern.config';
import { profilesConfig } from './module-configs/profiles.config';
import { projectsConfig } from './module-configs/projects.config';
import { scalesConfig } from './module-configs/scales.config';
import { sharedFeatureConfig } from './module-configs/shared-feature.config';
import { stylesConfig } from './module-configs/styles.config';
import { summaryConfig } from './module-configs/summary-data-access.config';
import { symbolPointsConfig } from './module-configs/symbolPoints.config';
import { assemblyTakeoffConfig } from './module-configs/takeoff-assemblies-data-access.config';
import { takeoffOrchestratorConfig } from './module-configs/takeoff-orchestrator.config';
import { termsConfig } from './module-configs/terms.config';
import { topazDataAccessConfig } from './module-configs/topaz-data-access.config';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { viewsConfig } from './module-configs/views.config';
import { wbsConfig } from './module-configs/wbs.config';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import { ApplicationSettingsApiService } from './module-services/application-settings-state.service';
import { AssembliesDataAccessStateService } from './module-services/assemblies-data-access-state.service';
import { AssembliesStateService } from './module-services/assemblies-state.service';
import { AssemblyTakeoffDataAccessStateService } from './module-services/assembly-takeoff-data-access-state.service';
import { TakeoffAssembliesFeatureStateService } from './module-services/assembly-takeoff-feature-state.service';
import { AttachmentsStateService } from './module-services/attachments-state.service';
import { AutoRenameFeatureStateService } from './module-services/auto-rename-feature-state.service';
import { AutomaticFittingsDataAccessStateService } from './module-services/automatic-fittings-data-access-state.service';
import { AutomaticFittingsFeatureStateService } from './module-services/automatic-fittings-feature-state.service';
import { CloseoutStateApiService } from './module-services/closeout-state.service';
import { ContentDataStateService } from './module-services/content-data-state.service';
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
import { ItemManagerDataAccessStateService } from './module-services/item-manager-data-access-state.service';
import { ItemManagerStateService } from './module-services/item-manager-state.service';
import { LayersStateApiService } from './module-services/layers-state.service';
import { LibraryTakeoffStateService } from './module-services/library-takeoff-state.service';
import { LicenseStateService } from './module-services/license-state.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { LuckinsDataAccessStateService } from './module-services/luckins-data-access-state.service';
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
import { SharedEstimatingGraphicalTakeoffDataAccessStateService } from './module-services/shared-estimating-graphical-takeoff-data-access-state.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './module-services/shared-estimating-graphical-takeoff-feature-state.service';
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
import { TermsStateService } from './module-services/terms-state.service';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { WbsStateApiService } from './module-services/wbs-state.service';
import { HttpinterceptService } from './services/httpintercept.service';
import { NavigationService } from './services/navigation.service';
import { stateSanitizer } from './stateSanitizer';
import { defaultsTranslocoConfig, translocoLoader } from './transloco.loader';
import { SharedEstimatingContentProviderFavoriteListsFeatureStateService } from './module-services/shared-estimating-content-provider-favorite-lists-feature-state.service';
import { StateService as SharedEstimatingContentProviderFavoriteListsFeatureStateServiceInterface } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { QuantityTakeoffComponent } from './libs/livecount/quantity-takeoff/quantity-takeoff.component';
import { ColumnOptionsComponentTsComponent } from './column-options-component.ts/column-options-component.ts.component';

@NgModule({
  declarations: [
    ApierrorComponent,
    McaaUserSettingComponent,
    AppComponent,
    QuantityTakeoffComponent,
    ColumnOptionsComponentTsComponent,
  ],
  providers: [
    { provide: TakeoffFavoritesFeatureStateServiceInterface, useExisting: TakeoffFavoritesFeatureStateService },
    { provide: TakeoffEstimateAssembliesStateServiceInterface, useExisting: TakeoffEstimateAssembliesStateService },
    { provide: ContentProviderItemLibraryFeatureStateService, useExisting: ContentProviderItemLibraryStateService },
    { provide: SummaryStateServiceInterface, useExisting: SummaryFeatureStateService },
    { provide: DrawingsDataAccessStateServiceInterface, useExisting: DrawingsDataAccessStateService },
    { provide: ContentDataStateServiceInterface, useExisting: ContentDataStateService },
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
    { provide: ItemManagerDataAccessStateServiceInterface, useExisting: ItemManagerDataAccessStateService },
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
    {
      provide: LuckinsDataAccessStateServiceInterface,
      useExisting: LuckinsDataAccessStateService,
    },
    {
      provide: TRANSLOCO_CONFIG,
      useValue: defaultsTranslocoConfig as TranslocoConfig,
    },
    translocoLoader,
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
      provide: ProfilesConfig,
      useValue: profilesConfig,
    },
    {
      provide: ContractorIntegrationConfig,
      useValue: contractorIntegrationConfig,
    },
    {
      provide: RelationshipManagerConfig,
      useValue: relationshipManagerConfig,
    },
    {
      provide: MepEmailConfig,
      useValue: mepEmailConfig,
    },
    {
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    { provide: AutomaticFittingsDataAccessStateServiceInterface, useExisting: AutomaticFittingsDataAccessStateService },
    { provide: AutomaticFittingsFeatureStateServiceInterface, useExisting: AutomaticFittingsFeatureStateService },
    OrchestrationFacade,
    MenuConfigFactory,
    { provide: SharedAssembliesStateServiceInterface, useExisting: AssembliesStateService },
    { provide: SharedAssembliesDataAccessStateServiceInterface, useExisting: AssembliesDataAccessStateService },
    {
      provide: AssetManagerConfig,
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
    { provide: TakeoffCustomItemsStateServiceInterface, useExisting: TakeoffCustomItemsStateService },
    { provide: BreadcrumbsStateServiceInterface, useExisting: BreadcrumbsApiStateService },
    { provide: AutoRenameFeatureStateServiceInterface, useExisting: AutoRenameFeatureStateService },
    { provide: FavoriteListsFeatureStateServiceInterface, useExisting: FavoriteListsFeatureStateService },
    { provide: SharedEstimatingContentProviderFavoriteListsFeatureStateServiceInterface, useExisting: SharedEstimatingContentProviderFavoriteListsFeatureStateService },
    AssembliesGuard,
  ],
  imports: [
    HcuiContentProviderLuckinsFeatureModule,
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
    SharedDrawingsDataAccessModule.forRoot(drawingsConfig),
    HcuiItemManagerDataAccessModule.forRoot(itemManagerConfig),
    HcuiItemManagerFeatureModule.forRoot(itemManagerFeatureConfig),
    HcuiLegacyLuckinsModule.forRoot(luckinsConfig),
    SharedContentProvidersLuckinsDataAccessModule.forRoot(luckinsDataAccessConfig),
    SharedContentProviderTopazDiscoveryDataAccessModule.forRoot(discoveryDataAccessConfig),
    HcuiContentProviderItemLibraryDataAccessModule.forRoot(myContentDataAccessConfig),
    HcuiContentProviderBuildingDataDataAccessModule.forRoot(buildingDataDataAccessConfig),
    HcuiContentProviderBuildingDataFeatureModule,
    HcuiContentProviderItemLibraryFeatureModule,
    HcuiSummaryDataAccessModule.forRoot(summaryConfig),
    HcuiCloseoutDataAccessModule,
    HcuiCloseoutFeatureModule,
    HcuiCloseoutDataAccessModule.forRoot(closeoutConfig),
    HcuiContentProvidersTopazComponentDataAccessModule.forRoot(topazDataAccessConfig),
    HcuiEstimatesDataAccessModule,
    HcuiProjectsDataAccessModule,
    SharedLegacyUiCommonModule,
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    HcuiLegacyContentDataModule.forRoot(contentDataConfig),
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
    ]),
    SharedGainsightDataAccessModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig),
    StoreRouterConnectingModule.forRoot(),
    EstimateModelsModule,
    !env.environment.production ? StoreDevtoolsModule.instrument({ stateSanitizer: stateSanitizer }) : [],
    AppRoutingModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    DragDropModule,
    SharedContactsFeatureModule,
    SharedContactsDataAccessModule.forRoot(contactsConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    HcuiApplicationSettingsDataAccessModule,
    HcuiTakeoffEstimateDataAccessModule.forRoot(estimateTakeoffConfig),
    HcuiTakeoffEstimateFeatureModule,
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    FeatureToggleModule,
    HcuiMcaaDataAccessModule.forRoot(mcaaDataAccessConfig),
    HcuiMcaaFeatureModule,
    HcuiWbsDataAccessModule.forRoot(wbsConfig),
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedViewsDataAccessModule.forRoot(viewsConfig),
    HcuiEstimateExportDataAccessModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedAutocountDataAccessModule.forRoot(patternConfig),
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    SharedStylesDataAccessModule.forRoot(stylesConfig),
    StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    HcuiSharedFeatureModule.forRoot(sharedFeatureConfig),
    SharedSymbolPointsDataAccessModule.forRoot(symbolPointsConfig),
    SharedEstimatingAttachmentsFeatureModule.forRoot(attachmentsConfig),
    SharedContentDistributorManagementFeatureModule,
    SharedContentDistributorManagementDataAccessModule.forRoot(
      distributorManagementConfig,
      relationshipManagerConfig,
      contractorIntegrationConfig
    ),
    SharedLegacyUiModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedContentDistributorPricingDataAccessModule.forRoot(distributorPricingDataAccessConfig),
    SharedContentProviderTopazAssembliesDataAccessModule.forRoot(assembliesDataAccessConfig),
    SharedContentProviderAssemblyLibraryAssembliesDataAccessModule.forRoot(assemblyLibraryDataAccessConfig),
    SharedContentDistributorPricingFeatureModule,
    HcuiProjectsFeatureModule,
    HcuiAutomaticFittingsDataAccessModule.forRoot(autoFittingsConfig),
    MultiWindowModule.forRoot({
      keyPrefix: 'ngxmw_',
      heartbeat: 1000,
      newWindowScan: 5000,
      messageTimeout: 10000,
      windowTimeout: 15000,
      windowSaveStrategy: WindowSaveStrategy.NONE,
    }),
    HcuiTakeoffOrchestratorDataAccessModule.forRoot(takeoffOrchestratorConfig),
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    AssembliesComponent,
    AssemblyBuilderComponent,
    SharedAssembliesDataAccessModule.forRoot(assembliesConfig),
    CtuiContentProvidersFeatureModule,
    SharedEstimatingContentProviderTopazAssembliesFeatureModule,
    HcuiTakeoffCustomItemsDataAccessModule.forRoot(customItemsConfig),
    HcuiTakeoffEstimateAssembliesDataAccessModule.forRoot(estimateAssembliesConfig),
    HcuiSharedUtilBreadcrumbsModule,
    HcuiTakeoffAssembliesDataAccessModule.forRoot(assemblyTakeoffConfig),
    SharedEstimatingContentProviderWorkbenchAssembliesFeatureModule,
    SharedEstimatingAutoRenameDataAccessModule.forRoot(autoRenameConfig),
    SharedEstimatingFavoriteListsDataAccessModule,
    SharedEstimatingFavoriteListsFeatureModule,
    SharedEstimatingUtilitiesRegionsIndustriesModule,
    SharedContentListManagementDataAccessModule.forRoot(contentListManagementConfig),
    HcuiEstimatesDataAccessModule.forRoot(copyJobOrchestratorConfig),
    HcuiSplitPrimaryDrawingFeatureModule,
    SharedEstimatingContentProviderFavoriteListsFeatureModule,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
  constructor() {}
}

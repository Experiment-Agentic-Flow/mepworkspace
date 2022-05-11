import { McaaUserSettingComponent } from './mcaa-user-setting/mcaa-user-setting.component';
import { navigationConfig } from './module-configs/navigation.config';
import { WbsStateApiService } from './module-services/wbs-state.service';
import { ProjectsDataAccessStateService } from './module-services/projects-data-access-state.service';
import { ProjectsFeatureStateService } from './module-services/projects-state.service';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DxMenuModule, DxPopoverModule, DxTooltipModule } from 'devextreme-angular';
import { NxModule } from '@nrwl/angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';
import { AppRoutingModule } from './app-routing.module';
import { TakeoffModule } from '@hcworkspace/takeoff';
import { reducers, metaReducers } from './+state/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { drawingsConfig } from './module-configs/drawings-data-access-config';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { LoggerModule } from '@hcworkspace/logger';
import { loggerConfig } from './module-configs/logger.config';
import { summaryConfig } from './module-configs/summary-data-access.config';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { NavigationService } from './services/navigation.service';
import { StateService as SharedCanvasFrameworkFeatureStateServiceInterface } from '@hcworkspace/shared/canvas-framework/feature';
import { SharedCanvasFrameworkFeatureStateService } from './module-services/shared-canvas-framework-feature-state.service';
import { StateService as SharedCanvasFrameworkUtilStateServiceInterface } from '@hcworkspace/shared/canvas-framework/util';
import { SharedCanvasFrameworkUtilStateService } from './module-services/shared-canvas-framework-util-state.service';
import { StateService as SharedAutocountFeatureStateServiceInterface } from '@hcworkspace/shared/autocount/feature';
import { SharedAutocountFeatureStateService } from './module-services/shared-autocount-feature-state.service';
import { StateService as SummaryStateServiceInterface } from '@hcworkspace/hcui/summary/feature';
import { StateService as SummaryStateServiceDataAccessInterface } from '@hcworkspace/hcui/summary/data-access';
import { SummaryFeatureStateService } from './module-services/summary-feature-state.service';
import { ApierrorComponent } from './apierror/apierror.component';
import { ContentDataStateService } from './module-services/content-data-state.service';
import { ContentProvidersStateService } from './module-services/content-providers-state.service';
import { ContentProvidersMyContentDataAccessStateService } from './module-services/content-providers-my-content-data-access-state.service';
import { StateService as ContentDataStateServiceInterface, ContentDataModule } from '@hcworkspace/content-data';
import { LuckinsModule } from '@hcworkspace/luckinsmodule';
import { translocoLoader, defaultsTranslocoConfig } from './transloco.loader';
import { TranslocoModule, TRANSLOCO_CONFIG, TranslocoConfig } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { IpaddressModule } from '@hcworkspace/ipaddress';
import { ipAddressConfig } from './module-configs/ipaddressConfig';
import {
  MepFeatureApi,
  SharedFeatureFlagsDataAccessModule,
  MepFeatureAuthApi,
} from '@hcworkspace/shared/feature-flags/data-access';
import { MepFeatureApiService } from './module-services/mep-feature-api.service';
import { MepFeatureAuthService } from './module-services/mep-feature-auth.service';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { gainsightConfig } from './module-configs/gainsight.config';
import { StateService as LuckinsStateServiceInterface } from '@hcworkspace/luckinsmodule';
import { LuckinsStateService } from './module-services/luckins-state.service';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import { TakeoffStateService } from './module-services/takeoff-state.service';
import { SharedLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/login-orchestration/data-access';
import {
  StateService as TakeoffStateServiceInterface,
  HcuiOldTakeoffDataAccessModule,
} from '@hcworkspace/hcui/old-takeoff/data-access';
import { AppSettingsStateService as AppSettingsStateServiceInterface } from '@hcworkspace/application-settings';
import {
  HcuiItemManagerDataAccessModule,
  StateService as ItemManagerDataAccessStateServiceInterface,
} from '@hcworkspace/hcui/item-manager/data-access';
import {
  HcuiItemManagerFeatureModule,
  StateService as ItemManagerStateServiceInterface,
} from '@hcworkspace/hcui/item-manager/feature';
import { StateService as EstimatesStateServiceInterface } from '@hcworkspace/hcui/estimates/feature';
import { EstimatesStateService } from './module-services/estimates-state.service';
import { itemManagerConfig } from './module-configs/item-manager.config';
import { autocountConfig } from './module-configs/autocount.config';
import { annotationsConfig } from './module-configs/annotations.config';
import { closeoutConfig } from './module-configs/closeout.config';
import { HcuiCloseoutDataAccessModule } from '@hcworkspace/hcui/closeout/data-access';
import { HcuiCloseoutFeatureModule } from '@hcworkspace/hcui/closeout/feature';
import { SharedContactsFeatureModule } from '@hcworkspace/shared/contacts/feature';
import { estimatesConfig } from './module-configs/estimates.config';
import { projectsConfig } from './module-configs/projects.config';
import { HcuiEstimatesConfig, HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateTakeoffDataAccessModule } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { HcuiEstimateTakeoffFeatureModule } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { ApplicationSettingsModule } from '@hcworkspace/application-settings';
import { ApplicationSettingsApiService } from './module-services/application-settings-state.service';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { contentDataConfig } from './module-configs/content-data.config';
import * as env from '../environments/environment';
import { luckinsConfig } from './module-configs/luckins.config';
import {
  SharedContentProvidersLuckinsDataAccessModule,
  StateService as LuckinsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/content-providers/luckins/data-access';
import { SharedContentProvidersTopazDataAccessModule } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { luckinsDataAccessConfig } from './module-configs/luckins-data-access.config';
import { topazDataAccessConfig } from './module-configs/topaz-data-access.config';
import { discoveryDataAccessConfig } from './module-configs/discovery-data-access.config';
import { myContentDataAccessConfig } from './module-configs/my-content-data-access.config';
import { SharedContactsDataAccessModule } from '@hcworkspace/shared/contacts/data-access';
import { SharedSitesDataAccessModule } from '@hcworkspace/shared/sites/data-access';
import { SharedSitesFeatureModule } from '@hcworkspace/shared/sites/feature';
import { contactsConfig } from './module-configs/contacts.config';
import { sitesConfig } from './module-configs/sites.config';
import { HcuiPicklistDataAccessModule } from '@hcworkspace/hcui/picklist/data-access';
import { picklistDataAccessConfig } from './module-configs/picklist-data-access.config';
import { PicklistNavigationService, HcuiPicklistFeatureModule } from '@hcworkspace/hcui/picklist/feature';
import { takeoffConfig } from './module-configs/takeoff.config';
import { EstimateTakeoffStateService } from './module-services/estimate-takeoff-state.service';
import { EstimateTakeoffDataAccessStateService } from './module-services/estimate-takeoff-data-access-state.service';
import { StateService as EstimateTakeoffStateServiceInterface } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { StateService as EstimateTakeoffDataAccessStateServiceInterface } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { LuckinsDataAccessStateService } from './module-services/luckins-data-access-state.service';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/terms-of-service/data-access';
import { termsConfig } from './module-configs/terms.config';
import { TermsStateService } from './module-services/terms-state.service';
import { CloseoutStateApiService } from './module-services/closeout-state.service';
import { CloseoutStateService as CloseoutStateServiceInterface } from '@hcworkspace/hcui/closeout/feature';
import { StateService as UtilsCommonStateServiceInterface } from '@hcworkspace/utils-common';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import { buildingDataDataAccessConfig } from './module-configs/building-data-data-access.config';
import { SharedContentProvidersBuildingDataDataAccessModule } from '@hcworkspace/shared/content-providers/building-data/data-access';
import { SharedDrawingsDataAccessModule } from '@hcworkspace/shared/drawings/data-access';
import {
  StateService as SharedDrawingsStateServiceInterface,
  DrawingsNavigationService,
} from '@hcworkspace/shared/drawings/feature';
import { StateService as SharedAnnotationsStateServiceInterface } from '@hcworkspace/shared/annotations/feature';
import { StateService as SharedAnnonationsDataAccessStateServiceInterface } from '@hcworkspace/shared/annotations/data-access';
import { StateService as DrawingsDataAccessStateServiceInterface } from '@hcworkspace/shared/drawings/data-access';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { estimateTakeoffConfig } from './module-configs/estimate-takeoff.config';
import { ItemManagerStateService } from './module-services/item-manager-state.service';
import { ItemManagerDataAccessStateService } from './module-services/item-manager-data-access-state.service';
import { HcuiContentProvidersMyContentDataAccessModule } from '@hcworkspace/hcui/content-providers/my-content/data-access';
import { SharedAutocountDataAccessModule } from '@hcworkspace/shared/autocount/data-access';
import { SharedAnnotationsDataAccessModule } from '@hcworkspace/shared/annotations/data-access';
import { HcuiSummaryDataAccessModule } from '@hcworkspace/hcui/summary/data-access';
import { HttpinterceptService } from './services/httpintercept.service';
import { HcuiMcaaDataAccessModule } from '@hcworkspace/hcui/mcaa/data-access';
import { mcaaDataAccessConfig } from './module-configs/mcaa-data-access.config';
import {
  HcuiMcaaFeatureModule,
  StateService as McaaFeatureStateServiceInterface,
} from '@hcworkspace/hcui/mcaa/feature';
import { McaaFeatureStateService } from './module-services/mcaa-feature-state.service';
import { GraphicalTakeoffStateService } from './module-services/graphical-takeoff-state.service';
import { GraphicalTakeoffDataAccessStateService } from './module-services/graphical-takeoff-data-access-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { SharedAnnotationsDataAccessStateService } from './module-services/shared-annotations-data-access-state.service';
import { StateService as GraphicalTakeoffStateServiceInterface } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { StateService as GraphicalTakeoffDataAccessStateServiceInterface } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { HcuiWbsDataAccessModule } from '@hcworkspace/hcui/wbs/data-access';
import { wbsConfig } from './module-configs/wbs.config';
import { WbsStateService as WbsStateServiceInterface } from '@hcworkspace/hcui/wbs/data-access';
import { ProjectsConfig, ProjectsStateService as ProjectsDataAccessStateServiceInterface } from '@hcworkspace/shared/projects/data-access';
import { HcuiProjectsFeatureModule, StateService as ProjectsHcuiFeatureStateServiceInterface } from '@hcworkspace/hcui/projects/feature';
import { EstimateExportStateService as EstimateExportStateServiceInterface } from './module-services/estimate-export-state.service';
import { StateService as EstimateExportStateService } from '@hcworkspace/hcui/estimate-export/data-access';
import { HcuiEstimateExportDataAccessModule } from '@hcworkspace/hcui/estimate-export/data-access';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared/mep-authenticate/data-access';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/mep-license/data-access';
import { StateService as ContentProvidersStateServiceInterface } from '@hcworkspace/hcui/content-providers/feature';
import { StateService as ContentProvidersMyContentDataAccessStateServiceInterface } from '@hcworkspace/hcui/content-providers/my-content/data-access';
import * as fromOrchestration from './+state/orchestration.reducer';
import { OrchestrationFacade } from './+state/orchestration.facade';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { AppComponent } from './app.component';
import { HcuiGraphicalTakeoffDataAccessModule } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { StateService as PicklistStateServiceInterface } from '@hcworkspace/hcui/picklist/data-access';
import { PickListStateService } from './module-services/picklist-state.service';
import { sharedFeatureConfig } from './module-configs/shared-feature.config';
import { HcuiSharedFeatureModule } from '@hcworkspace/hcui/shared/feature';
import { MenuConfigFactory } from './menu/menu-config-factory';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { SharedUserSettingsStateService } from './module-services/shared-user-settings-state.service';
import { SharedLayerStateService } from './module-services/shared-layer-state.service';
import { StateService as SharedUserSettingsStateServiceInterface } from '@hcworkspace/shared/user-settings/feature';
import { SharedUserSettingsDataAccessStateService } from './module-services/shared-user-settings-data-access-state.service';
import { StateService as SharedUserSettingsDataAccessStateServiceInterface } from '@hcworkspace/shared/user-settings/data-access';
import { StateService as SharedLayerStateServiceInterface } from '@hcworkspace/shared/layers/feature';
import { SharedUserSettingsDataAccessModule } from '@hcworkspace/shared/user-settings/data-access';
import { userSettingsConfig } from './module-configs/user-settings.config';
import { SharedScalesDataAccessModule } from '@hcworkspace/shared/scales/data-access';
import { SharedSymbolPointsDataAccessModule } from '@hcworkspace/shared/symbol-points/data-access';
import { symbolPointsConfig } from './module-configs/symbolPoints.config';
import { scalesConfig } from './module-configs/scales.config';
import { stylesConfig } from './module-configs/styles.config';
import { SharedScalesStateService } from './module-services/shared-scales-state.service';
import { StateService as SharedScalesStateServiceInterface } from '@hcworkspace/shared/scales/feature';
import { AttachmentsStateService } from './module-services/attachments-state.service';
import {
  StateService as AttachmentsStateServiceInterface,
  HcuiAttachmentsFeatureModule,
} from '@hcworkspace/hcui/attachments/feature';
import { attachmentsConfig } from './module-configs/attachments.config';
import { HcuiProjectsDataAccessModule } from '@hcworkspace/hcui/projects/data-access';
import { distributorManagementConfig } from './module-configs/distributor-management.config';
import { SharedContentDistributorManagementFeatureModule } from '@hcworkspace/shared/content/distributor/management/feature';
import { DistributorManagementFeatureStateService } from './module-services/distributor-management-feature-state.service';
import { StateService as DistributorManagementFeatureStateServiceInterface } from '@hcworkspace/shared/content/distributor/management/feature';
import { SharedStylesDataAccessModule } from '@hcworkspace/shared/styles/data-access';
import { SharedContentDistributorManagementDataAccessModule } from '@hcworkspace/shared/content/distributor/management/data-access';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { SharedLayersDataAccessModule } from '@hcworkspace/shared/layers/data-access';
import { layersConfig } from './module-configs/layers.config';
import { viewsConfig } from './module-configs/views.config';
import { LayersStateService as layersStateServiceInterface } from '@hcworkspace/shared/layers/data-access';
import { LayersStateApiService } from './module-services/layers-state.service';

import { NAVIGATION_STATE_SERVICE, SharedNavigationFeatureModule } from '@hcworkspace/shared/navigation/feature';
import { SharedNavigationDataAccessModule } from '@hcworkspace/shared/navigation/data-access';

import { NavigationStateService } from './module-services/navigation-state.service';
import { EstimatesConfig } from '@hcworkspace/shared/estimates/data-access';
import { SharedContentDistributorPricingDataAccessModule } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { distributorPricingDataAccessConfig } from './module-configs/distributor-pricing-data-access.config';
import { SharedContentProviderTopazAssembliesDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { assembliesDataAccessConfig } from './module-configs/assemblies-data-access.config';
import { SharedContentPricingStateService } from './module-services/shared-content-pricing-state.service';
import { StateService as SharedContentPricingStateServiceInterface } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { SharedContentDistributorPricingFeatureModule } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { StateService as ProjectSharedFeatureStateServiceInterface } from '@hcworkspace/shared/projects/feature';
import { ProjectsSharedFeatureStateService } from './module-services/shared-projects-state.service';
import { GainsightConfigService } from '@hcworkspace/shared/gainsight/data-access';
import { ViewsDataAccessStateService } from './module-services/views-data-access-state.service';
import { MultiWindowModule, WindowSaveStrategy } from 'ngx-multi-window';
import { SharedViewsDataAccessModule, ViewsStateService as ViewsDataAccessStateServiceInterface } from '@hcworkspace/shared/views/data-access';

@NgModule({
  declarations: [ApierrorComponent, McaaUserSettingComponent, AppComponent],
  providers: [
    { provide: SummaryStateServiceInterface, useExisting: SummaryFeatureStateService },
    { provide: SummaryStateServiceDataAccessInterface, useExisting: SummaryFeatureStateService },
    { provide: DrawingsDataAccessStateServiceInterface, useExisting: DrawingsDataAccessStateService },
    { provide: ContentDataStateServiceInterface, useExisting: ContentDataStateService },
    { provide: ContentProvidersStateServiceInterface, useExisting: ContentProvidersStateService },
    {
      provide: ContentProvidersMyContentDataAccessStateServiceInterface,
      useExisting: ContentProvidersMyContentDataAccessStateService,
    },
    { provide: LuckinsStateServiceInterface, useExisting: LuckinsStateService },
    { provide: TakeoffStateServiceInterface, useExisting: TakeoffStateService },
    { provide: EstimatesStateServiceInterface, useExisting: EstimatesStateService },
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsApiService },
    { provide: ItemManagerStateServiceInterface, useExisting: ItemManagerStateService },
    { provide: ItemManagerDataAccessStateServiceInterface, useExisting: ItemManagerDataAccessStateService },
    { provide: EstimateTakeoffStateServiceInterface, useExisting: EstimateTakeoffStateService },
    { provide: EstimateTakeoffDataAccessStateServiceInterface, useExisting: EstimateTakeoffDataAccessStateService },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: CloseoutStateServiceInterface, useExisting: CloseoutStateApiService },
    { provide: GraphicalTakeoffStateServiceInterface, useExisting: GraphicalTakeoffStateService },
    { provide: GraphicalTakeoffDataAccessStateServiceInterface, useExisting: GraphicalTakeoffDataAccessStateService },
    { provide: MepFeatureApi, useExisting: MepFeatureApiService },
    { provide: MepFeatureAuthApi, useExisting: MepFeatureAuthService },
    { provide: EstimateExportStateService, useExisting: EstimateExportStateServiceInterface },
    { provide: SharedDrawingsStateServiceInterface, useExisting: SharedDrawingsStateService },
    { provide: SharedAnnotationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: SharedAnnonationsDataAccessStateServiceInterface, useExisting: SharedAnnotationsDataAccessStateService },
    { provide: PicklistStateServiceInterface, useExisting: PickListStateService },
    { provide: SharedUserSettingsStateServiceInterface, useExisting: SharedUserSettingsStateService },
    { provide: SharedUserSettingsDataAccessStateServiceInterface, useExisting: SharedUserSettingsDataAccessStateService },
    { provide: SharedLayerStateServiceInterface, useExisting: SharedLayerStateService },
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
      provide: PicklistNavigationService,
      useExisting: NavigationService,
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
      provide: SharedCanvasFrameworkUtilStateServiceInterface,
      useExisting: SharedCanvasFrameworkUtilStateService,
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
    { provide: DistributorManagementFeatureStateServiceInterface, useExisting: DistributorManagementFeatureStateService },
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
      useValue: estimatesConfig as EstimatesConfig,
    },
    {
      provide: HcuiEstimatesConfig,
      useValue: estimatesConfig,
    },
    {
      provide: ProjectsConfig,
      useValue: projectsConfig,
    },
    {
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
    OrchestrationFacade,
    MenuConfigFactory,
  ],
  imports: [
    UtilsCommonModule,
    BrowserModule,
    HttpClientModule,
    DxPopoverModule,
    DxTooltipModule,
    DxMenuModule,
    AngularSvgIconModule,
    NxModule.forRoot(),
    HcuiEstimatesFeatureModule.overrideTranslations({}),
    TakeoffModule,
    HcuiOldTakeoffDataAccessModule.forRoot(takeoffConfig),
    SharedDrawingsDataAccessModule.forRoot(drawingsConfig),
    HcuiItemManagerDataAccessModule.forRoot(itemManagerConfig),
    HcuiItemManagerFeatureModule,
    LuckinsModule.forRoot(luckinsConfig),
    SharedContentProvidersLuckinsDataAccessModule.forRoot(luckinsDataAccessConfig),
    SharedContentProvidersTopazDataAccessModule.forRoot(topazDataAccessConfig),
    SharedContentProviderTopazDiscoveryDataAccessModule.forRoot(discoveryDataAccessConfig),
    HcuiContentProvidersMyContentDataAccessModule.forRoot(myContentDataAccessConfig),
    SharedContentProvidersBuildingDataDataAccessModule.forRoot(buildingDataDataAccessConfig),
    HcuiSummaryDataAccessModule.forRoot(summaryConfig),
    HcuiCloseoutDataAccessModule,
    HcuiCloseoutFeatureModule,
    HcuiCloseoutDataAccessModule.forRoot(closeoutConfig),
    HcuiEstimatesDataAccessModule,
    HcuiPicklistFeatureModule,
    HcuiProjectsDataAccessModule,
    UiCommonModule,
    LoggerModule.forRoot(loggerConfig),
    ContentDataModule.forRoot(contentDataConfig),
    IpaddressModule.forRoot(ipAddressConfig),
    HcuiPicklistDataAccessModule.forRoot(picklistDataAccessConfig),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([OrchestrationEffects, LoginOrchestrationEffects]),
    SharedGainsightDataAccessModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig),
    StoreRouterConnectingModule.forRoot(),
    EstimateModelsModule,
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    AppRoutingModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DragDropModule,
    SharedContactsFeatureModule,
    SharedContactsDataAccessModule.forRoot(contactsConfig),
    SharedSitesFeatureModule,
    SharedSitesDataAccessModule.forRoot(sitesConfig),
    ApplicationSettingsModule.forRoot(applicationSettingsConfig),
    HcuiEstimateTakeoffDataAccessModule.forRoot(estimateTakeoffConfig),
    HcuiEstimateTakeoffFeatureModule,
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    FeatureToggleModule,
    HcuiMcaaDataAccessModule.forRoot(mcaaDataAccessConfig),
    HcuiMcaaFeatureModule,
    HcuiWbsDataAccessModule.forRoot(wbsConfig),
    SharedLayersDataAccessModule.forRoot(layersConfig),
    SharedViewsDataAccessModule.forRoot(viewsConfig),
    HcuiGraphicalTakeoffDataAccessModule,
    HcuiEstimateExportDataAccessModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedAutocountDataAccessModule.forRoot(autocountConfig),
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
    SharedScalesDataAccessModule.forRoot(scalesConfig),
    SharedStylesDataAccessModule.forRoot(stylesConfig),
    StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
    SharedUserSettingsDataAccessModule.forRoot(userSettingsConfig),
    HcuiSharedFeatureModule.forRoot(sharedFeatureConfig),
    SharedSymbolPointsDataAccessModule.forRoot(symbolPointsConfig),
    HcuiAttachmentsFeatureModule.forRoot(attachmentsConfig),
    SharedContentDistributorManagementFeatureModule,
    SharedContentDistributorManagementDataAccessModule.forRoot(distributorManagementConfig),
    SharedUiModule,
    SharedLoginOrchestrationDataAccessModule,
    SharedNavigationDataAccessModule.forRoot(navigationConfig),
    SharedNavigationFeatureModule,
    SharedContentDistributorPricingDataAccessModule.forRoot(distributorPricingDataAccessConfig),
    SharedContentProviderTopazAssembliesDataAccessModule.forRoot(assembliesDataAccessConfig),
    SharedContentDistributorPricingFeatureModule,
    HcuiProjectsFeatureModule,
    MultiWindowModule.forRoot({
      keyPrefix: 'ngxmw_',
      heartbeat: 1000,
      newWindowScan: 5000,
      messageTimeout: 10000,
      windowTimeout: 15000,
      windowSaveStrategy: WindowSaveStrategy.NONE,
    })
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
  constructor() {}
}

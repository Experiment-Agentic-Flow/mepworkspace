import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import {
  DistributorIntegrationConfig,
  JobContentsConfig,
  ProcurementProjectsService,
  SxuiProcurementProjectsDataAccessModule,
} from '@hcworkspace/sxui/procurement-projects/data-access';
import {
  ManageProcurementProjectService,
  StateService as ProjectFeatureStateServiceInterface,
  SxuiProcurementProjectsFeatureModule,
} from '@hcworkspace/sxui/procurement-projects/feature';
import {
  StateService as ManageContractorsFeatureStateServiceInterface,
  SxuiManageContractorsFeatureModule,
} from '@hcworkspace/sxui/manage-contractors/feature';

import { StateService as OrdersFeatureStateServiceInterface } from '@hcworkspace/sxui/orders/feature';
import { OrdersFeatureStateService } from './module-services/orders-feature-state.service';
import { SearchStateService as SearchFeatureStateServiceInterface } from '@hcworkspace/sxui/search/feature';
import { SearchFeatureStateService } from './module-services/search-feature-state.service';
import {
  StateService as OrdersDataAccessStateServiceInterface,
  SxuiOrdersDataAccessModule,
} from '@hcworkspace/sxui/orders/data-access';
import { OrdersDataAccessStateService } from './module-services/orders-data-access-state.service';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import {
  SharedApplicationSettingsDataAccessModule,
  StateService as AppSettingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/application-settings/data-access';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';

import {
  ContractorIntegrationConfig,
  DistributorConfig,
  RelationshipManagerConfig,
  SharedContentDistributorManagementDataAccessModule,
} from '@hcworkspace/shared/content/distributor/management/data-access';
import {
  SharedContentDistributorManagementFeatureModule,
  StateService as SharedContentDistributorManagementStateServiceInterface,
} from '@hcworkspace/shared/content/distributor/management/feature';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { ProfilesConfig, ProjectsConfig, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import {
  ManageProjectService,
  StateService as ProjectSharedFeatureStateServiceInterface,
} from '@hcworkspace/shared/platform/projects/feature';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoModule, provideTransloco } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import * as env from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { jobContentsConfig } from './module-configs/job-contents-config';
import { distributorIntegrationConfig } from './module-configs/distributor-integration.config';
import { contractorIntegrationConfig } from './module-configs/contractor-integration.config';
import { relationshipManagerConfig } from './module-configs/realtionship-manager.config';
import { distributorConfig } from './module-configs/distributor.config';
import { contractorConfig } from './module-configs/contractor.config';
import { distributorManagementConfig } from './module-configs/distributor-management.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { loggerConfig } from './module-configs/logger.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { projectsConfig } from './module-configs/projects.config';
import { profilesConfig } from './module-configs/profiles.config';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import { FeatureFlagsApiService } from './module-services/feature-flags-api.service';
import { FeatureFlagsAuthService } from './module-services/feature-flags-auth.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { ProcurementProjectsStateService } from './module-services/procurement-projects-state.service';
import { TermsStateService } from './module-services/terms-state.service';
import { SharedContentDistributorPricingDataAccessModule } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { distributorPricingDataAccessConfig } from './module-configs/distributor-pricing-data-access.config';
import { SharedContentPricingStateService } from './module-services/shared-content-pricing-state.service';
import { StateService as SharedContentPricingStateServiceInterface } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { SharedContentDistributorManagementStateService } from './module-services/shared-content-distributor-management-state.service';
import { ordersDataAccessConfig } from './module-configs/orders-data-access.config';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { mepEmailConfig } from './module-configs/mep-email.config';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { ManageContractorsStateService } from './module-services/manage-contractors-state.service';
import {
  ContractorConfig,
  SxuiManageContractorsDataAccessModule,
} from '@hcworkspace/sxui/manage-contractors/data-access';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatLegacyTabsModule as MatTabsModule } from '@angular/material/legacy-tabs';
import { SxuiJobAnalysisFeatureModule } from '@hcworkspace/sxui/job-analysis/feature';
import { SxuiJobAnalysisDataAccessModule } from '@hcworkspace/sxui/job-analysis/data-access';
import { SxuiQuotesAndOrdersFeatureModule } from '@hcworkspace/sxui/quotes-and-orders/feature';
import { SxuiPriceFileProcessingDataAccessModule } from '@hcworkspace/sxui/price-file-processing/data-access';
import { SxuiSearchFeatureModule } from 'libs/sxui/search/feature/src/lib/sxui-search-feature.module';
import { discoveryDataAccessConfig } from './module-configs/discovery-data-access.config';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { distributorFilesConfig } from './module-configs/distributor-files.config';
import { DistributorFilesConfig } from 'libs/sxui/manage-contractors/data-access/src/lib/config/distributor-files.config';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { AppEndpointModule } from './app-endpoint.module';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';

@NgModule({
  declarations: [AppComponent],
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
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader
    }),
    provideTranslocoLocale(),
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
    { provide: AppSettingsDataAccessStateServiceInterface, useExisting: ApplicationSettingsDataAccessStateService },
    { provide: MepFeatureApi, useExisting: FeatureFlagsApiService },
    { provide: MepFeatureAuthApi, useExisting: FeatureFlagsAuthService },
    { provide: SharedContentPricingStateServiceInterface, useExisting: SharedContentPricingStateService },
    {
      provide: SharedContentDistributorManagementStateServiceInterface,
      useExisting: SharedContentDistributorManagementStateService,
    },

    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    {
      provide: ProjectSharedFeatureStateServiceInterface,
      useExisting: ProcurementProjectsStateService,
    },
    {
      provide: ProjectFeatureStateServiceInterface,
      useExisting: ProcurementProjectsStateService,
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
      provide: ProjectsService,
      useExisting: ProcurementProjectsService,
    },
    {
      provide: ManageProjectService,
      useExisting: ManageProcurementProjectService,
    },
    {
      provide: JobContentsConfig,
      useValue: jobContentsConfig,
    },
    {
      provide: DistributorIntegrationConfig,
      useValue: distributorIntegrationConfig,
    },
    {
      provide: RelationshipManagerConfig,
      useValue: relationshipManagerConfig,
    },
    {
      provide: ContractorConfig,
      useValue: contractorConfig,
    },
    {
      provide: DistributorConfig,
      useValue: distributorConfig,
    },
    {
      provide: DistributorFilesConfig,
      useValue: distributorFilesConfig,
    },
    {
      provide: ContractorIntegrationConfig,
      useValue: contractorIntegrationConfig,
    },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    {
      provide: OrdersDataAccessStateServiceInterface,
      useExisting: OrdersDataAccessStateService,
    },
    {
      provide: OrdersFeatureStateServiceInterface,
      useExisting: OrdersFeatureStateService,
    },
    {
      provide: SearchFeatureStateServiceInterface,
      useExisting: SearchFeatureStateService,
    },
    {
      provide: MepEmailConfig,
      useValue: mepEmailConfig,
    },
    {
      provide: ManageContractorsFeatureStateServiceInterface,
      useExisting: ManageContractorsStateService,
    },
  ],
  imports: [
    AppEndpointModule,
    BrowserModule,
    CommonModule,
    HttpClientModule,
    AppRoutingModule,
    RouterModule.forRoot([], {}),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: true,
        strictActionImmutability: true,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([LoginOrchestrationEffects, OrchestrationEffects, MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedApplicationNavigationFeatureModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedPlatformGainsightUtilModule,
    SharedContentDistributorManagementFeatureModule,
    SxuiProcurementProjectsDataAccessModule.forRoot(jobContentsConfig),
    SharedContentDistributorManagementDataAccessModule.forRoot(
      distributorManagementConfig,
      distributorConfig,
      relationshipManagerConfig,
      contractorIntegrationConfig
    ),
    SxuiProcurementProjectsFeatureModule,
    SharedContentDistributorPricingDataAccessModule.forRoot(distributorPricingDataAccessConfig),
    SxuiOrdersDataAccessModule.forRoot(ordersDataAccessConfig),
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    SharedContentProviderTopazDiscoveryDataAccessModule.forRoot(discoveryDataAccessConfig),
    SxuiManageContractorsFeatureModule,
    SxuiManageContractorsDataAccessModule.forRoot(contractorConfig),
    SxuiJobAnalysisDataAccessModule,
    BrowserAnimationsModule,
    MatTabsModule,
    SxuiJobAnalysisFeatureModule,
    SxuiQuotesAndOrdersFeatureModule,
    SxuiSearchFeatureModule,
    SxuiPriceFileProcessingDataAccessModule,
  ],

  bootstrap: [AppComponent],
})
export class AppModule {}

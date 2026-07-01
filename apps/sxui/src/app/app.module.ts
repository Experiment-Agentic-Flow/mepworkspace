import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import {
  StateService as ManageContractorsFeatureStateServiceInterface,
  SxuiManageContractorsFeatureModule,
} from '@hcworkspace/sxui/manage-contractors/feature';
import {
  JobContentsConfig,
  ProcurementProjectsService,
  SxuiProcurementProjectsDataAccessModule,
} from '@hcworkspace/sxui/procurement-projects/data-access';
import {
  ManageProcurementProjectService,
  StateService as ProjectFeatureStateServiceInterface,
  SxuiProcurementProjectsFeatureModule,
} from '@hcworkspace/sxui/procurement-projects/feature';

import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MepEmailConfig } from '@hcworkspace/shared-platform-mep-email-data-access';
import {
  SharedApplicationSettingsDataAccessModule,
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
import { SharedContentDistributorManagementFeatureModule } from '@hcworkspace/shared/content/distributor/management/feature';
import { DISTRIBUTOR_MANAGEMENT_CONFIG } from '@hcworkspace/shared/content/distributor/management/feature';
import { StateService as SharedContentPricingStateServiceInterface } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { SharedEstimatingContentTopazDataAccessModule } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import {
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { ProjectsConfig, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import {
  ManageProjectService,
  StateService as ProjectSharedFeatureStateServiceInterface,
} from '@hcworkspace/shared/platform/projects/feature';
import {
  SharedTermsOfServiceDataAccessModule
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxuiJobAnalysisDataAccessModule } from '@hcworkspace/sxui/job-analysis/data-access';
import { SxuiJobAnalysisFeatureModule } from '@hcworkspace/sxui/job-analysis/feature';
import { StateService as OrdersDataAccessStateServiceInterface } from '@hcworkspace/sxui/orders/data-access';
import { StateService as OrdersFeatureStateServiceInterface } from '@hcworkspace/sxui/orders/feature';
import { SxuiPriceFileProcessingDataAccessModule } from '@hcworkspace/sxui/price-file-processing/data-access';
import { SxuiQuotesAndOrdersFeatureModule } from '@hcworkspace/sxui/quotes-and-orders/feature';
import { SearchStateService as SearchFeatureStateServiceInterface } from '@hcworkspace/sxui/search/feature';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { SxuiSearchFeatureModule } from 'libs/sxui/search/feature/src/lib/sxui-search-feature.module';
import * as env from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { AppEndpointModule } from './app-endpoint.module';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { jobContentsConfig } from './module-configs/job-contents-config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepEmailConfig } from './module-configs/mep-email.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { projectsConfig } from './module-configs/projects.config';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { ManageContractorsStateService } from './module-services/manage-contractors-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { OrdersDataAccessStateService } from './module-services/orders-data-access-state.service';
import { OrdersFeatureStateService } from './module-services/orders-feature-state.service';
import { ProcurementProjectsStateService } from './module-services/procurement-projects-state.service';
import { SearchFeatureStateService } from './module-services/search-feature-state.service';
import { SharedContentPricingStateService } from './module-services/shared-content-pricing-state.service';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';
import { of } from 'rxjs';

@NgModule({
  declarations: [AppComponent],
  providers: [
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
    { provide: SharedContentPricingStateServiceInterface, useExisting: SharedContentPricingStateService },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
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
    !env.environment.production ? StoreDevtoolsModule.instrument({connectInZone: true}) : [],
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedApplicationNavigationFeatureModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedPlatformGainsightUtilModule,
    SharedContentDistributorManagementFeatureModule,
    SxuiProcurementProjectsDataAccessModule.forRoot(jobContentsConfig),
    SxuiProcurementProjectsFeatureModule,
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    SharedEstimatingContentTopazDataAccessModule,
    SxuiManageContractorsFeatureModule,
    SxuiJobAnalysisDataAccessModule,
    BrowserAnimationsModule,
    SxuiJobAnalysisFeatureModule,
    SxuiQuotesAndOrdersFeatureModule,
    SxuiSearchFeatureModule,
    SxuiPriceFileProcessingDataAccessModule,
  ],

  bootstrap: [AppComponent],
})
export class AppModule {}

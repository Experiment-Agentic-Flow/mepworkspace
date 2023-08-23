import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import {
  CtuiContentProvidersFeatureModule,
  StateService as CtuiDiscoveryNAElecticalContentProviderStateServiceInterface,
} from '@hcworkspace/ctui/content-providers/feature';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  SharedApplicationSettingsDataAccessModule,
  StateService as AppSettingsDataAccessStateServiceInterface,
} from '@hcworkspace/shared/application-settings/data-access';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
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
  SharedContentProviderTopazDiscoveryDataAccessModule,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { SharedEstimatingContentProviderTopazComponentFeatureModule } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  AssembliesConfigService,
  AssetManagerConfig,
  SharedAssembliesDataAccessModule,
  StateService as SharedAssembliesDataAccessStateServiceInterface,
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  SharedAssembliesFeatureModule,
  StateService as SharedAssembliesStateServiceInterface,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { AssetManager } from '@trimble-creator/assembly';

import * as env from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { regionsIndustriesHelperConfig } from './module-configs/regions-industries-helper.config';
import { assembliesConfig } from './module-configs/assemblies.config';
import { discoveryDataAccessConfig } from './module-configs/discovery-data-access.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { gainsightConfig } from './module-configs/gainsight.config';
import { loggerConfig } from './module-configs/logger.config';
import { logrocketDataAccessConfig } from './module-configs/logrocket-data-access.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { termsConfig } from './module-configs/terms.config';
import { ApplicationSettingsDataAccessStateService } from './module-services/application-settings-data-access-state.service';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import { AssembliesDataAccessStateService } from './module-services/assemblies-data-access-state.service';
import { CtuiAssembliesStateService } from './module-services/ctui-assemblies-state.service';
import { CtuiDiscoveryNAStateService } from './module-services/ctui-discovery-na-state.service';
import { FeatureFlagsApiService } from './module-services/feature-flags-api.service';
import { FeatureFlagsAuthService } from './module-services/feature-flags-auth.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { TermsStateService } from './module-services/terms-state.service';
import { TranslocoRootModule } from './transloco-root.module';
import { SharedEstimatingUtilitiesRegionsIndustriesModule } from '@hcworkspace/shared/estimating/utilities/regions-industries';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    CommonModule,
    AppRoutingModule,
    RouterModule.forRoot([]),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: true,
        strictActionImmutability: true,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    SharedApplicationLoginOrchestrationDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedLegacyLoggerModule.forRoot(loggerConfig),
    TranslocoRootModule,
    SharedLegacyUiModule,
    SharedApplicationNavigationFeatureModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedGainsightDataAccessModule,
    SharedAssembliesFeatureModule,
    SharedAssembliesDataAccessModule.forRoot(assembliesConfig),
    EstimateModelsModule,
    SharedContentProviderTopazDiscoveryDataAccessModule.forRoot(discoveryDataAccessConfig),
    CtuiContentProvidersFeatureModule,
    SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
    SharedEstimatingContentProviderTopazComponentFeatureModule,
    SharedEstimatingUtilitiesRegionsIndustriesModule(regionsIndustriesHelperConfig),
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    { provide: AppSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
    { provide: AppSettingsDataAccessStateServiceInterface, useExisting: ApplicationSettingsDataAccessStateService },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: MepFeatureApi, useExisting: FeatureFlagsApiService },
    { provide: MepFeatureAuthApi, useExisting: FeatureFlagsAuthService },
    {
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    {
      provide: AssembliesConfigService,
      useValue: assembliesConfig,
    },
    {
      provide: AssetManagerConfig,
      useFactory: () =>
        new AssetManager(env.environment.assetURI, env.environment.topazDiscoveryURI),
    },
    { provide: SharedAssembliesStateServiceInterface, useExisting: CtuiAssembliesStateService },
    { provide: SharedAssembliesDataAccessStateServiceInterface, useExisting: AssembliesDataAccessStateService },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    { provide: CtuiDiscoveryNAElecticalContentProviderStateServiceInterface, useExisting: CtuiDiscoveryNAStateService },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

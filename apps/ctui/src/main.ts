import { AppEndpointModule } from './app/app-endpoint.module';
import { enableProdMode, importProvidersFrom } from '@angular/core';
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { routes } from './app/routes';
import { AppComponent } from './app/app.component';
import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { provideTransloco } from '@ngneat/transloco';
import { provideTranslocoLocale } from '@ngneat/transloco-locale';
import { TranslocoHttpLoader, getTranslocoConfig } from './app/transloco-root.module';
import { AssetManager } from '@trimble-creator/assembly';
import { NavigationStateService } from './app/module-services/navigation-state.service';
import { FeatureFlagsApiService } from './app/module-services/feature-flags-api.service';
import { FeatureFlagsAuthService } from './app/module-services/feature-flags-auth.service';
import { ApplicationSettingsStateService } from './app/module-services/application-settings-state.service';
import { ApplicationSettingsDataAccessStateService } from './app/module-services/application-settings-data-access-state.service';
import { TermsStateService } from './app/module-services/terms-state.service';
import { CtuiAssembliesStateServiceOld } from './app/module-services/ctui-assemblies-state.service';
import { CtuiAssembliesStateService } from './app/module-services/ctui-assemblies-state.service';
import { AssembliesDataAccessStateServiceOld } from './app/module-services/assemblies-data-access-state.service';
import { AssembliesDataAccessStateService } from './app/module-services/assemblies-data-access-state.service';
import { LoginOrchestrationStateService } from './app/module-services/login-ochestration-state.service';
import { CtuiDiscoveryNAStateService } from './app/module-services/ctui-discovery-na-state.service';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import { SharedTermsOfServiceDataAccessModule } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { SharedApplicationLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import {
  AssembliesConfigService as AssembliesConfigServiceOld,
  AssetManagerConfig as AssetManagerConfigOld,
  SharedAssembliesDataAccessModule as SharedAssembliesDataAccessModuleOld, 
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { CtuiContentProvidersFeatureModule } from '@hcworkspace/ctui/content-providers/feature';
import { SharedPlatformLogrocketDataAccessModule } from '@hcworkspace/shared/platform/logrocket/data-access';
import { SharedEstimatingContentProviderTopazComponentFeatureModule } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { SharedEstimatingUtilitiesRegionsIndustriesModule } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { metaReducers, reducers } from './app/+state/app.reducer';
import { LoginOrchestrationEffects } from './app/+state/login-orchestration/login-orchestration.effects';
import { environment } from './environments/environment';
import { mepAuthenticateDataAccessConfig } from './app/module-configs/mep-authenticate-data-access.config';
import { mepLicenseConfig } from './app/module-configs/mep-license.config';
import { applicationSettingsConfig } from './app/module-configs/application-settings.config';
import { featureFlagsConfig } from './app/module-configs/feature-flags.config';
import { loggerConfig } from './app/module-configs/logger.config';
import { navigationConfig } from './app/module-configs/navigation.config';
import { assembliesConfigOld } from './app/module-configs/assemblies.config';
import { discoveryDataAccessConfig } from './app/module-configs/discovery-data-access.config';
import { logrocketDataAccessConfig } from './app/module-configs/logrocket-data-access.config';
import { StateService as AppSettingsDataAccessStateServiceInterface } from '@hcworkspace/shared/application-settings/data-access';
import { StateService as AppSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
import { StateService as TermsStateServiceInterface } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { StateService as SharedAssembliesDataAccessStateServiceInterfaceOld } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { SharedAssembliesDataAccessModule, StateService as SharedAssembliesDataAccessStateServiceInterface } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import {
  AssembliesGuard as AssembliesGuardOld,
  AssemblyItemsUpdateMonitor as AssemblyItemsUpdateMonitorOld,
  StateService as SharedAssembliesStateServiceInterfaceOld,
} from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import {
  AssemblyItemsUpdateMonitor,
  StateService as SharedAssembliesStateServiceInterface,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/feature';
import { StateService as SharedLoginOrchestrationStateServiceInterface } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { StateService as CtuiDiscoveryNAElecticalContentProviderStateServiceInterface } from '@hcworkspace/ctui/content-providers/feature';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { RedirectGuard } from '@hcworkspace/shared/utilities/routing';
import { UtilsCommonStateService } from './app/module-services/utils-common-state.service';
import {
  StateService as UtilsCommonStateServiceInterface,
  SharedLegacyUtilsCommonModule,
} from '@hcworkspace/shared/legacy/utils-common';
import { StateService as WorkbenchAssembliesFeatureInterface } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { WorkbenchAssembliesFeatureStateService } from './app/module-services/workbench-assemblies-feature-state.service'
import { StateService as AssemblyLibraryDataAccessInterface } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { AssemblyLibraryDataAccessStateService } from './app/module-services/assembly-library-data-access-state.service'

if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
  providers: [
    AssembliesGuardOld,
    RedirectGuard, 
    DatePipe,
    importProvidersFrom(
      AppEndpointModule,
      BrowserModule,
      CommonModule,
      RouterModule.forRoot(routes, {}),
      StoreModule.forRoot(reducers, {
        metaReducers,
        runtimeChecks: {
          strictStateImmutability: true,
          strictActionImmutability: true,
          strictStateSerializability: false,
          strictActionSerializability: false,
        },
      }),
      AngularSvgIconModule.forRoot({
        loader: {
          provide: SvgLoader,
          useClass: SvgCustomLoader,
          deps: [HttpClient],
        },
      }),
      BrowserModule,
      HttpClientModule,
      CommonModule,
      EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
      SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
      !environment.production ? StoreDevtoolsModule.instrument() : [],
      SharedMepLicenseFeatureModule,
      SharedEstimatingUserInterfaceIndustryToolbarModule,
      SharedUserInterfaceMepDialogModule,
      SharedContentUnifiedSearchFeatureModule,
      SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
      SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
      SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
      SharedTermsOfServiceDataAccessModule,
      SharedApplicationLoginOrchestrationDataAccessModule,
      SharedLegacyLoggerModule.forRoot(loggerConfig),
      AssemblyItemsUpdateMonitorOld,
      AssemblyItemsUpdateMonitor,
      SharedLegacyUiModule,
      SharedApplicationNavigationFeatureModule,
      SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
      SharedPlatformGainsightUtilModule,
      SharedAssembliesDataAccessModuleOld.forRoot(assembliesConfigOld),
      SharedAssembliesDataAccessModule,
      SharedContentProviderTopazDiscoveryDataAccessModule.forRoot(discoveryDataAccessConfig),
      CtuiContentProvidersFeatureModule,
      SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
      SharedEstimatingContentProviderTopazComponentFeatureModule,
      SharedEstimatingUtilitiesRegionsIndustriesModule,
      SharedLegacyUtilsCommonModule
    ),
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => environment.type,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => environment.region,
    },
    {
      provide: TERMS_CONFIG_COMMON_TAG,
      useFactory: () => environment.termsCommonTag,
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader
    }),
    provideTranslocoLocale(),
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
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
    {
      provide: AssembliesConfigServiceOld,
      useValue: assembliesConfigOld,
    },
    {
      provide: AssetManagerConfigOld,
      useFactory: () => new AssetManager(environment.assetURI, environment.topazDiscoveryURI),
    },
    { provide: SharedAssembliesStateServiceInterfaceOld, useExisting: CtuiAssembliesStateServiceOld },
    { provide: SharedAssembliesStateServiceInterface, useExisting: CtuiAssembliesStateService },
    { provide: SharedAssembliesDataAccessStateServiceInterfaceOld, useExisting: AssembliesDataAccessStateServiceOld },
    { provide: SharedAssembliesDataAccessStateServiceInterface, useExisting: AssembliesDataAccessStateService },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    { provide: CtuiDiscoveryNAElecticalContentProviderStateServiceInterface, useExisting: CtuiDiscoveryNAStateService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: WorkbenchAssembliesFeatureInterface, useExisting: WorkbenchAssembliesFeatureStateService },
    { provide: AssemblyLibraryDataAccessInterface, useExisting: AssemblyLibraryDataAccessStateService },
  ],
}).catch((err) => console.error(err));

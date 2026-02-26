import { CommonModule, DatePipe } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule } from '@angular/common/http';
import { enableProdMode, importProvidersFrom } from '@angular/core';
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { ContentListManagementApi } from '@hcworkspace/shared/content/list-management/api';
import { ContentListManagementApiService } from '@hcworkspace/shared/content/list-management/data-access';
import { SharedContentListManagementFeatureModule } from '@hcworkspace/shared/content/list-management/feature';
import { CONTENT_LIST_ITEM_RESOLVER } from '@hcworkspace/shared/content/list-management/model';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedEstimatingContentProviderTopazComponentFeatureModule } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import {
  CustomAssembliesApiService,
  SharedAssembliesDataAccessModule,
} from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { AssemblyItemsUpdateMonitor } from '@hcworkspace/shared/estimating/content/assembly-library/feature';
import { SharedEstimatingItemLibraryDataAccessModule } from '@hcworkspace/shared/estimating/content/item-library/data-access';
import { SharedEstimatingContentTopazDataAccessModule } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { SharedEstimatesDataAccessModule } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SharedEstimatingUserInterfaceIndustryToolbarModule } from '@hcworkspace/shared/estimating/user-interface/industry-toolbar';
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
import { SharedTermsOfServiceDataAccessModule } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { provideTransloco } from '@jsverse/transloco';
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { metaReducers, reducers } from './app/+state/app.reducer';
import { LoginOrchestrationEffects } from './app/+state/login-orchestration/login-orchestration.effects';
import { AppEndpointModule } from './app/app-endpoint.module';
import { AppComponent } from './app/app.component';
import { applicationSettingsConfig } from './app/module-configs/application-settings.config';
import { featureFlagsConfig } from './app/module-configs/feature-flags.config';
import { logrocketDataAccessConfig } from './app/module-configs/logrocket-data-access.config';
import { mepAuthenticateDataAccessConfig } from './app/module-configs/mep-authenticate-data-access.config';
import { mepLicenseConfig } from './app/module-configs/mep-license.config';
import { navigationConfig } from './app/module-configs/navigation.config';
import { LoginOrchestrationStateService } from './app/module-services/login-ochestration-state.service';
import { NavigationStateService } from './app/module-services/navigation-state.service';
import { UtilsCommonStateService } from './app/module-services/utils-common-state.service';
import { routes } from './app/routes';
import { TranslocoHttpLoader, getTranslocoConfig } from './app/transloco-root.module';
import { environment } from './environments/environment';

if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
  providers: [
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
      !environment.production ? StoreDevtoolsModule.instrument({ connectInZone: true }) : [],
      SharedMepLicenseFeatureModule,
      SharedEstimatingUserInterfaceIndustryToolbarModule,
      SharedUserInterfaceMepDialogModule,
      SharedContentUnifiedSearchFeatureModule,
      SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
      SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
      SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
      SharedTermsOfServiceDataAccessModule,
      SharedApplicationLoginOrchestrationDataAccessModule,
      AssemblyItemsUpdateMonitor,
      SharedLegacyUiModule,
      SharedApplicationNavigationFeatureModule,
      SharedContentListManagementFeatureModule,
      SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
      SharedPlatformGainsightUtilModule,
      SharedEstimatingItemLibraryDataAccessModule,
      SharedAssembliesDataAccessModule,
      SharedEstimatingContentTopazDataAccessModule,
      SharedPlatformLogrocketDataAccessModule.forRoot(logrocketDataAccessConfig),
      SharedEstimatingContentProviderTopazComponentFeatureModule,
      SharedLegacyUtilsCommonModule,
      SharedEstimatesDataAccessModule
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
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: CustomAssembliesApi, useExisting: CustomAssembliesApiService },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    { provide: ContentListManagementApi, useExisting: ContentListManagementApiService },
    { provide: CONTENT_LIST_ITEM_RESOLVER, useValue: {} },
  ],
}).catch((err) => console.error(err));

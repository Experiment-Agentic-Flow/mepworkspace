import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { ServiceWorkerModule } from '@angular/service-worker';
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
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { SharedPlatformGainsightUtilModule } from '@hcworkspace/shared/platform/gainsight/util';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import {
  SharedTermsOfServiceDataAccessModule
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { LOGGER_CONFIG } from '@hcworkspace/shared/utilities/logger';
import { SxmobileProjectsDataAccessModule } from '@hcworkspace/sxmobile/projects/data-access';
import { SxmobileProjectsFeatureModule } from '@hcworkspace/sxmobile/projects/feature';
import { SxmobileQuickListFeatureModule } from '@hcworkspace/sxmobile/quick-list/feature';
import { SxmobileRequisitionsDataAccessModule } from '@hcworkspace/sxmobile/requisitions/data-access';
import { SxmobileRequisitionsFeatureModule } from '@hcworkspace/sxmobile/requisitions/feature';
import { SxmobileSharedFeatureModule } from '@hcworkspace/sxmobile/shared/feature';
import { provideTransloco, TranslocoModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import LogRocket from 'logrocket';
import * as env from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { AppEndpointModule } from './app-endpoint.module';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { ErrorHandlingInterceptorService } from './module-services/error-handling-interceptor.service';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { NavigationBarComponent } from './navigation-bar/navigation-bar.component';
import { getTranslocoConfig, TranslocoHttpLoader } from './transloco-root.module';

@NgModule({
  declarations: [AppComponent, NavigationBarComponent],
  imports: [
    AppEndpointModule,
    BrowserModule,
    CommonModule,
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
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: env.environment.production,
      registrationStrategy: 'registerWhenStable:30000',
    }),
    EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    TranslocoModule,
    TranslocoLocaleModule,
    SharedApplicationNavigationFeatureModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedMepLicenseFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule,
    !env.environment.production ? StoreDevtoolsModule.instrument({ connectInZone: true }) : [],
    SharedApplicationLoginOrchestrationDataAccessModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedPlatformGainsightUtilModule,
    SxmobileProjectsDataAccessModule,
    SxmobileProjectsFeatureModule,
    SxmobileRequisitionsDataAccessModule,
    SxmobileRequisitionsFeatureModule,
    SxmobileQuickListFeatureModule,
    DxSelectBoxModule,
    DxTemplateModule,
    SharedUserInterfaceMepSpinnerModule,
    SxmobileSharedFeatureModule,
  ],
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
      useClass: ErrorHandlingInterceptorService,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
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
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
    provideAnimations(),
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { provideTransloco, TranslocoModule } from '@ngneat/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import * as env from '../environments/environment';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { TERMS_CONFIG_COMMON_TAG } from '@hcworkspace/shared/platform/terms-of-service/tokens';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { navigationConfig } from './module-configs/navigation.config';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ErrorHandlingInterceptorService } from './module-services/error-handling-interceptor.service';
import { DxToastModule } from 'devextreme-angular';
import { LOGGER_CONFIG } from '@hcworkspace/shared/utilities/logger';
import LogRocket from 'logrocket';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedMepLicenseFeatureModule } from '@hcworkspace/shared/platform/mep-license/feature';
import { QuickAddsAssistantUploadsDataAccessModule } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { QuickAddsAssistantUploadsFeatureModule } from '@hcworkspace/quick-adds-assistant/uploads/feature';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    CommonModule,
    HttpClientModule,
    AppRoutingModule,
    RouterModule.forRoot([], { scrollPositionRestoration: 'enabled' }),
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
    SharedApplicationNavigationFeatureModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedMepLicenseFeatureModule,
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    !env.environment.production ? StoreDevtoolsModule.instrument({ connectInZone: true }) : [],
    TranslocoModule,
    TranslocoLocaleModule,
    SharedUserInterfaceMepSpinnerModule,
    DxToastModule,
    QuickAddsAssistantUploadsDataAccessModule,
    QuickAddsAssistantUploadsFeatureModule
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
      useClass: HttpInterceptService,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorHandlingInterceptorService,
      multi: true,
    },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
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
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

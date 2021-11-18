
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { TranslocoRootModule } from './transloco-root.module';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FlexLayoutModule } from '@angular/flex-layout';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { SharedMepLicenseV3DataAccessModule } from '@hcworkspace/shared/mep-license-v3/data-access';
import { SharedMepLicenseV3FeatureModule } from '@hcworkspace/shared/mep-license-v3/feature';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared/mep-authenticate/data-access';
import { SharedLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/login-orchestration/data-access';
import {
  MepFeatureApi,
  SharedFeatureFlagsDataAccessModule,
  MepFeatureAuthApi,
} from '@hcworkspace/shared/feature-flags/data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { LoggerModule } from '@hcworkspace/logger';
import { StateService as ApplicationSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';

import { loggerConfig } from './module-configs/logger.config';
import { termsConfig } from './module-configs/terms.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { AppRoutingModule } from './app-routing.module';
import { HttpInterceptService } from './services/httpintercept.service';
import { AppComponent } from './app.component';
import * as env from '../environments/environment';
import { WelcomeComponent } from './components/welcome/welcome.component';
import { reducers, metaReducers } from './+state/app.reducer';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import { FeatureFlagsApiService } from './module-services/feature-flags-api.service';
import { FeatureFlagsAuthService } from './module-services/feature-flags-auth.service';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import {
  NAVIGATION_STATE_SERVICE,
  SharedNavigationFeatureModule,
  StateService as NavigationStateServiceInterface,
} from '@hcworkspace/shared/navigation/feature';
import { SharedNavigationDataAccessModule } from '@hcworkspace/shared/navigation/data-access';
import { navigationConfig } from './module-configs/navigation.config';
import { NavigationStateService } from './module-services/navigation-state.service';
import { gainsightConfig } from './module-configs/gainsight.config';
import { GainsightModule } from '@hcworkspace/gainsight';

import { SharedTermsOfServiceDataAccessModule,  StateService as TermsStateServiceInterface,} from '@hcworkspace/shared/terms-of-service/data-access';
import { TermsStateService } from './module-services/terms-state.service';
@NgModule({
  declarations: [AppComponent, WelcomeComponent],
  imports: [
    BrowserModule,
    CommonModule,
    FlexLayoutModule,
    HttpClientModule,
    AppRoutingModule,
    RouterModule.forRoot([]),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([DataPersistence, LoginOrchestrationEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedMepLicenseV3FeatureModule,
    SharedMepLicenseV3DataAccessModule.forRoot(mepLicenseConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    TranslocoModule,
    TranslocoLocaleModule.init(),
    LoggerModule.forRoot(loggerConfig),
    TranslocoRootModule,
    SharedLoginOrchestrationDataAccessModule,
    SharedUiModule,
    SharedNavigationFeatureModule,
    SharedNavigationDataAccessModule.forRoot(navigationConfig),
    GainsightModule.forRoot(gainsightConfig),
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    { provide: ApplicationSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
    { provide: MepFeatureApi, useExisting: FeatureFlagsApiService },
    { provide: MepFeatureAuthApi, useExisting: FeatureFlagsAuthService },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: TermsStateServiceInterface, useExisting: TermsStateService },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

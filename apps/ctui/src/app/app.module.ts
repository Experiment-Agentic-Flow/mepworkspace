import { FeatureFlagsApiService } from './module-services/feature-flags-api.service';
import { ApplicationSettingsStateService } from './module-services/application-settings-state.service';
import { TermsStateService } from './module-services/terms-state.service';
import { termsConfig } from './module-configs/terms.config';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { featureFlagsConfig } from './module-configs/feature-flags.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { loggerConfig } from './module-configs/logger.config';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { FlexLayoutModule } from '@angular/flex-layout';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { LoggerModule } from '@hcworkspace/logger';
import { TranslocoRootModule } from './transloco-root.module';
import { AppRoutingModule } from './app-routing.module';
import { StoreModule } from '@ngrx/store';
import * as env from '../environments/environment';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared/mep-authenticate/data-access';
import { SharedMepLicenseV3FeatureModule } from '@hcworkspace/shared/mep-license-v3/feature';
import { SharedMepLicenseV3DataAccessModule } from '@hcworkspace/shared/mep-license-v3/data-access';
import {
  MepFeatureApi,
  MepFeatureAuthApi,
  SharedFeatureFlagsDataAccessModule,
} from '@hcworkspace/shared/feature-flags/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedNavigationFeatureModule,
} from '@hcworkspace/shared/navigation/feature';
import { SharedNavigationDataAccessModule } from '@hcworkspace/shared/navigation/data-access';
import { navigationConfig } from './module-configs/navigation.config';
import { NavigationStateService } from './module-services/navigation-state.service';
import { gainsightConfig } from './module-configs/gainsight.config';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { HttpInterceptService } from './services/httpintercept.service';
import { metaReducers, reducers } from './+state/app.reducer';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { StateService as ApplicationSettingsStateServiceInterface } from '@hcworkspace/shared/application-settings/feature';
import { FeatureFlagsAuthService } from './module-services/feature-flags-auth.service';

import {
  SharedTermsOfServiceDataAccessModule,
  StateService as TermsStateServiceInterface,
} from '@hcworkspace/shared/terms-of-service/data-access';
import { SharedLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/login-orchestration/data-access';
import { ApierrorComponent } from './apierror/apierror.component';
import { CtuiAssembliesFeatureModule } from '@hcworkspace/ctui/assemblies/feature';

@NgModule({
  declarations: [AppComponent, ApierrorComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    CommonModule,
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
    SharedFeatureFlagsDataAccessModule.forRoot(featureFlagsConfig),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    SharedTermsOfServiceDataAccessModule.forRoot(termsConfig),
    SharedLoginOrchestrationDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    LoggerModule.forRoot(loggerConfig),
    TranslocoRootModule,
    FlexLayoutModule,
    SharedUiModule,
    SharedNavigationFeatureModule,
    SharedNavigationDataAccessModule.forRoot(navigationConfig),
    SharedGainsightDataAccessModule,
    CtuiAssembliesFeatureModule
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    { provide: ApplicationSettingsStateServiceInterface, useExisting: ApplicationSettingsStateService },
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
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

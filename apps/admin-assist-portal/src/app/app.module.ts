import { NgModule } from '@angular/core';
import { AppComponent } from './app.component';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import * as env from '../environments/environment';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {
  AdminAssistPortalLoginFeatureModule,
  LoginStateServiceInterface,
} from '@hcworkspace/admin-assist-portal/login/feature';
import {
  AdminAssistPortalHomeFeatureModule,
  HomeStateServiceInterface,
} from '@hcworkspace/admin-assist-portal/home/feature';
import {
  AdminAssistPortalBranchSearchFeatureModule,
  BranchSearchStateServiceInterface,
} from '@hcworkspace/admin-assist-portal/branch-search/feature';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { metaReducers, reducers } from './+state/app.reducer';
import { CommonModule } from '@angular/common';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { AppEndpointModule } from './app-endpoint.module';
import * as spinnerReducer from './+state/spinner/spinner.reducer';
import * as toastMessageReducer from './+state/toast-message/toast-message.reducer';
import { loginOrchestrationReducer } from './+state/login-orchestration/login-orchestration.reducer';
import { adminAssistReducer } from './+state/admin-assist/admin-assist.reducer';
import { AdminAssistEffects } from './+state/admin-assist/admin-assist.effects';
import { AdminAssistPortalStateService } from './module-services/admin-assist-portal-state.service';
import {
  AdminAssistPortalTransitionFeatureModule,
  TransitionStateServiceInterface,
} from '@hcworkspace/admin-assist-portal/transition/feature';
import {
  AdminAssistPortalBranchConfigFeatureModule,
  BranchConfigStateServiceInterface,
} from '@hcworkspace/admin-assist-portal/branch-config/feature';
import { AdminAssistPortalConstants } from '../settings/admin-assist-portal-constants';
import { erpRegistrationReducer } from './+state/erp-registration/erp-registration.reducer';
import { ErpRegistrationEffects } from './+state/erp-registration/erp-registration.effects';
import { distributorOnboardingReducer } from './+state/distributor-onboarding/distributor-onboarding.reducer';
import { DistributorOnboardingEffects } from './+state/distributor-onboarding/distributor-onboarding.effects';
import {
  AdminAssistPortalIntegratedDistributorsFeatureModule,
  IntegratedDistributorsStateServiceInterface,
} from '@hcworkspace/admin-assist-portal/integrated-distributors/feature';
import {
  AdminAssistPortalDistributorIntegrationsFeatureModule,
  DistributorIntegrationsStateServiceInterface,
} from '@hcworkspace/admin-assist-portal/distributor-integrations/feature';
import { AdminAssistPortalSharedFeatureModule } from '@hcworkspace/admin-assist-portal/shared/feature';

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
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
    {
      provide: LoginStateServiceInterface,
      useExisting: AdminAssistPortalStateService,
    },
    {
      provide: HomeStateServiceInterface,
      useExisting: AdminAssistPortalStateService,
    },
    {
      provide: BranchSearchStateServiceInterface,
      useExisting: AdminAssistPortalStateService,
    },
    {
      provide: TransitionStateServiceInterface,
      useExisting: AdminAssistPortalStateService,
    },
    {
      provide: BranchConfigStateServiceInterface,
      useExisting: AdminAssistPortalStateService,
    },
    {
      provide: DistributorIntegrationsStateServiceInterface,
      useExisting: AdminAssistPortalStateService,
    },
    {
      provide: IntegratedDistributorsStateServiceInterface,
      useExisting: AdminAssistPortalStateService,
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
    StoreModule.forFeature(AdminAssistPortalConstants.LOGIN_ORCHESTRATION_FEATURE_KEY, loginOrchestrationReducer),
    StoreModule.forFeature(AdminAssistPortalConstants.ADMIN_ASSIST_FEATURE_KEY, adminAssistReducer),
    StoreModule.forFeature(AdminAssistPortalConstants.SPINNER_FEATURE_KEY, spinnerReducer.spinnerReducer),
    StoreModule.forFeature(
      AdminAssistPortalConstants.TOAST_MESSAGE_FEATURE_KEY,
      toastMessageReducer.toastMessageReducer
    ),
    StoreModule.forFeature(AdminAssistPortalConstants.ERP_REGISTRATION_FEATURE_KEY, erpRegistrationReducer),
    StoreModule.forFeature(AdminAssistPortalConstants.DISTRIBUTOR_ONBOARDING_FEATURE_KEY, distributorOnboardingReducer),
    EffectsModule.forRoot([
      LoginOrchestrationEffects,
      MepAuthenticateEffects,
      AdminAssistEffects,
      ErpRegistrationEffects,
      DistributorOnboardingEffects,
    ]),
    !env.environment.production ? StoreDevtoolsModule.instrument({ connectInZone: true }) : [],
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    TranslocoModule,
    TranslocoLocaleModule,
    BrowserAnimationsModule,
    AdminAssistPortalSharedFeatureModule,
    AdminAssistPortalTransitionFeatureModule,
    AdminAssistPortalLoginFeatureModule,
    AdminAssistPortalHomeFeatureModule,
    AdminAssistPortalBranchSearchFeatureModule,
    AdminAssistPortalBranchConfigFeatureModule,
    AdminAssistPortalDistributorIntegrationsFeatureModule,
    AdminAssistPortalIntegratedDistributorsFeatureModule,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

import { AssetIqPortalHomeFeatureModule } from '@hcworkspace/asset-iq-portal/home/feature';
import { AssetIqPortalTransitionFeatureModule } from '@hcworkspace/asset-iq-portal/transition/feature';
import {
  AssetIqPortalLoginFeatureModule,
  LoginStateServiceInterface,
} from '@hcworkspace/asset-iq-portal/login/feature';
import { AppComponent } from './app.component';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { SharedMepAuthenticateFeatureModule } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { metaReducers, reducers } from './+state/app.reducer';
import { StoreModule } from '@ngrx/store';
import { MepAuthenticateEffects } from 'libs/shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.effects';
import { EffectsModule } from '@ngrx/effects';
import { SharedMepAuthenticateDataAccessModule } from 'libs/shared/platform/mep-authenticate/data-access/src/lib/shared-mep-authenticate-data-access.module';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';
import * as env from '../environments/environment';
import { AppEndpointModule } from './app-endpoint.module';
import { AUTHENTICATION_BASE_URI, AUTHORIZATION_BASE_URI } from '@hcworkspace/shared/platform/mep-authenticate/tokens';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { AssetIqPortalStateService } from './module-services/asset-iq-portal-state.service';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';

@NgModule({
  declarations: [AppComponent],
  providers: [
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => env.environment.type,
    },
    {
      provide: AUTHORIZATION_BASE_URI,
      useFactory: () => env.environment.authorizationURI,
    },
    {
      provide: AUTHENTICATION_BASE_URI,
      useFactory: () => env.environment.authenticationURI,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => env.environment.region,
    },
    {
      provide: LoginStateServiceInterface,
      useExisting: AssetIqPortalStateService,
    },
    provideHttpClient(),
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
  ],
  imports: [
    AppRoutingModule,
    AppEndpointModule,
    AssetIqPortalHomeFeatureModule,
    BrowserModule,
    CommonModule,
    RouterModule.forRoot([], {}),
    AssetIqPortalLoginFeatureModule,
    AssetIqPortalTransitionFeatureModule,
    ModusAngularComponentsModule,
    SharedMepAuthenticateFeatureModule,
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: true,
        strictActionImmutability: true,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  bootstrap: [AppComponent],
})
export class AppModule {}

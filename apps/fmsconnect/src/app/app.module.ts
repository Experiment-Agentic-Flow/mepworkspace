import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import {
  FmsConnectFeatureModule,
  StateService as FmsShellStateServiceInterface,
} from '@hcworkspace/fmsconnect/feature';
import { fmsConfig } from './module-configs/fms-env.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AppRoutingModule } from './app-routing.module';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { FmsconnectFacade } from '@hcworkspace/fmsconnect/data-access';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';
import { FmsShellStateService } from './module-services/fms-shell-state.service';
import { AppEndpointModule } from './app-endpoint.module';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import * as env from '../environments/environment';

@NgModule({
  declarations: [AppComponent],
  imports: [
    AppEndpointModule,
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    RouterModule.forRoot([], { initialNavigation: 'enabledBlocking' }),
    FmsConnectFeatureModule.forRoot(fmsConfig),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    TranslocoModule,
    TranslocoLocaleModule,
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
      provide: FmsconnectFacade,
    },
    {
      provide: FmsShellStateServiceInterface,
      useExisting: FmsShellStateService,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

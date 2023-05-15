
import { NgModule } from '@angular/core';
import * as env from '../environments/environment';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserModule } from '@angular/platform-browser';
import { StoreModule } from '@ngrx/store';
import { metaReducers, reducers } from './+state/app.reducer';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { EffectsModule } from '@ngrx/effects';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { NavigationStateService } from './module-services/navigation-state.service';
import { navigationConfig } from './module-configs/navigation.config';
import { loggerConfig } from './module-configs/logger.config';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoRootModule } from './transloco-root.module';
import { CommonModule } from '@angular/common';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { gainsightConfig } from './module-configs/gainsight.config';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { SharedLegacyLoggerModule } from '@hcworkspace/shared/legacy/logger';
import { ViconextQtyTakeoffFeatureModule } from '@hcworkspace/viconext/qty-takeoff/feature';
import { ViconextQtyTakeoffDataAccessModule } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    HttpClientModule,
    SharedApplicationNavigationFeatureModule,
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: env.environment.type === 'dev',
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects]),
    // intercept routes in store
    StoreRouterConnectingModule.forRoot(),
    // initilize DevTools -> Redux
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    ViconextQtyTakeoffFeatureModule,
    ViconextQtyTakeoffDataAccessModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    TranslocoRootModule,
    SharedGainsightDataAccessModule,
    SharedLegacyLoggerModule.forRoot(loggerConfig),
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    {
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

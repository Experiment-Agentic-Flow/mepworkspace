import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { FmsConnectFeatureModule } from '@hcworkspace/fmsconnect/feature';
import { fmsConfig } from './module-configs/fms-env.config';
import * as env from '../environments/environment';
import { gainsightConfig } from './module-configs/gainsight.config';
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
import { AppRoutingModule} from './app-routing.module';
import { GainsightConfigService, SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { FmsconnectFacade } from '@hcworkspace/fmsconnect/data-access';
import { TranslocoRootModule } from './transloco-root.module'
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';


@NgModule({
  declarations: [AppComponent],
  imports: [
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
    SharedGainsightDataAccessModule,
    TranslocoModule,
    TranslocoRootModule,
    TranslocoLocaleModule.forRoot(),
  ],
  providers: [
    {
      provide: GainsightConfigService,
      useValue: gainsightConfig,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    {
      provide: FmsconnectFacade
    }
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

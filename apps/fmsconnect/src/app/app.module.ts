import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { FmsConnectFeatureModule } from '@hcworkspace/fmsconnect/feature';
import { fmsConfig } from './module-configs/fms-env.config';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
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
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}

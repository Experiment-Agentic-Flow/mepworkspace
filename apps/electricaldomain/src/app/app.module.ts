import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { appRoutes } from './app.routes';
import { supplyConfig } from './module-configs/supply-data-access.config';
import {
  ElectricaldomainSupplyDataAccessModule,
} from '@hcworkspace/electricaldomain/supply/data-access';
import { StoreModule } from '@ngrx/store';
import { metaReducers, reducers } from './+state/app.reducer';
import * as fromOrchestration from './+state/orchestration.reducer';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import * as env from '../environments/environment';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
     RouterModule.forRoot(appRoutes, { initialNavigation: 'enabledBlocking' }),    
     ElectricaldomainSupplyDataAccessModule.forRoot(supplyConfig),
     StoreModule.forRoot(reducers, {
       metaReducers,
       runtimeChecks: {
         strictStateImmutability: false,
         strictActionImmutability: false,
         strictStateSerializability: false,
         strictActionSerializability: false,
       },
     }),
     EffectsModule.forRoot([OrchestrationEffects]),
     StoreModule.forFeature(fromOrchestration.ORCHESTRATION_FEATURE_KEY, fromOrchestration.reducer),
     !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { HttpClientModule } from '@angular/common/http';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared/mep-authenticate/data-access';
import { TranslocoConfig, TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { translocoLoader, defaultsTranslocoConfig } from './module-configs/transloco.config';

import { mepLccAuthenticateDataAccessConfig } from './module-configs/mep-lcc-authenticate-data-access.config';
import { reducers, metaReducers } from './+state/app.reducer';
import * as env from '../environments/environment';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { LoginEffects } from './+state/login/login.effects';
import { NavHeaderComponent } from './nav-header/nav-header.component';
import { CurentUserComponent } from './curent-user/curent-user.component'

@NgModule({
  declarations: [AppComponent, NavHeaderComponent, CurentUserComponent],
  imports: [
    CommonModule,
    HttpClientModule,
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false
      }
    }),
    EffectsModule.forRoot([DataPersistence, LoginEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepLccAuthenticateDataAccessConfig),
    TranslocoModule,
    AppRoutingModule,
    // intercept routes in store
    StoreRouterConnectingModule.forRoot(),
    // initilize DevTools -> Redux
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
  ],
  providers: [
    { provide: Window, useFactory: () => window },
    {
      provide: TRANSLOCO_CONFIG,
      useValue: defaultsTranslocoConfig as TranslocoConfig
    },
    translocoLoader,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

import { CommonModule } from '@angular/common';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared/mep-authenticate/data-access';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { AppRoutingModule } from './app-routing.module';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { ActionReducerMap, MetaReducer, StoreModule } from '@ngrx/store';
import * as fromRouter from '@ngrx/router-store';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { HttpClientModule } from '@angular/common/http';

export const metaReducers: Array<MetaReducer<any, any>> = [];
export const reducers: ActionReducerMap<AppState> = {
  router: fromRouter.routerReducer,
};
export interface AppState {
  router: fromRouter.RouterReducerState;
}
@NgModule({
  declarations: [AppComponent],
  imports: [
    HttpClientModule,
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    RouterModule.forRoot([], { initialNavigation: 'enabled' }),
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([DataPersistence]),
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}

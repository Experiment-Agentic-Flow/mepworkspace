import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import * as env from '../environments/environment';
import { AppComponent } from './app.component';
import { metaReducers, reducers } from './+state/app.reducer';
import { AppRoutingModule } from './app-routing.module';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { navigationConfig } from './module-configs/navigation.config';
import { TranslocoRootModule } from './transloco-root.module';
import { DataPersistence } from '@nrwl/angular';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import {
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { CsuiLandingFeatureModule } from '@hcworkspace/csui/landing/feature';

@NgModule({
  declarations: [AppComponent],
  providers: [
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
  ],
  imports: [
    BrowserModule,
    CommonModule,
    HttpClientModule,
    RouterModule.forRoot([], { relativeLinkResolution: 'legacy' }),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedApplicationNavigationFeatureModule,
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    TranslocoModule,
    TranslocoLocaleModule.init(),
    TranslocoRootModule,
    StoreModule.forRoot(reducers, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([DataPersistence, LoginOrchestrationEffects, MepAuthenticateEffects]),
    CsuiLandingFeatureModule,
    AppRoutingModule,
  ],

  bootstrap: [AppComponent],
})
export class AppModule { }

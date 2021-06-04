import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { TranslocoConfig, TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { mepLccAuthenticateDataAccessConfig } from './module-configs/mep-lcc-authenticate-data-access.config';
import { translocoLoader, defaultsTranslocoConfig } from './module-configs/transloco.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { estimatesConfig } from './module-configs/estimates.config';
import { drawingsConfig } from './module-configs/drawings-data-access-config';

import { EstimatesStateService } from './module-services/estimates-state.service';
import { DrawingsStateService } from './module-services/drawings-state.service';
import { DrawingsDataAccessStateService } from './module-services/drawings-data-access-state.service';
import { SharedDrawingsStateService } from './module-services/shared-drawings-state.service';
import { SharedAnnotationStateService } from './module-services/shared-annotations-state.service';
import { NavigationService } from './services/navigation.service';

import { MepfeatureModule } from '@hcworkspace/mepfeature';
import { LoggerModule } from '@hcworkspace/logger';
import { HttpInterceptService } from './services/httpintercept.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { SignalREffects } from 'ngrx-signalr';

import { metaReducers } from './+state/app.reducer';
import { notificationReducer } from './+state/notifications/notifications.reducer';
import * as env from '../environments/environment';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { LoginEffects } from './+state/login/login.effects';
import { NotificationEffects } from './+state/notifications/notifications.effects';
import { NavHeaderComponent } from './nav-header/nav-header.component';
import { CurentUserComponent } from './curent-user/curent-user.component';

// TODO: these libraries shared with hcui are not in a shared scope
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared/mep-authenticate/data-access';
import { HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/mep-license/data-access';
import { EstimatesGuard, HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';
import { SharedDrawingsDataAccessModule } from '@hcworkspace/shared/drawings/data-access';
import {
  StateService as TakeoffStateServiceInterface,
  HcuiOldTakeoffDataAccessModule
} from '@hcworkspace/hcui/old-takeoff/data-access';
import { StateService as EstimatesStateServiceInterface } from '@hcworkspace/hcui/estimates/feature';
import {
  DrawingsNavigationService,
  StateService as DrawingsStateServiceInterface,
} from '@hcworkspace/hcui/drawings/feature';
import { StateService as DrawingsDataAccessStateServiceInterface } from '@hcworkspace/shared/drawings/data-access';
import { StateService as SharedDrawingsDataAccessStateServiceInterface } from '@hcworkspace/shared/drawings/feature';
import { GainsightModule } from '@hcworkspace/gainsight';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { SharedAnnotationsFeatureModule, StateService as SharedAnnonationsStateServiceInterface } from '@hcworkspace/shared/annotations/feature';
import { SharedAnnotationsDataAccessModule } from '@hcworkspace/shared/annotations/data-access';
import { annotationsConfig } from './module-configs/annotations.config';
import { StateService as CanvasStateServiceInterface } from '@hcworkspace/canvas';
import { CanvasStateService } from './module-services/canvas-state.service';
import { TakeoffStateService } from './module-services/takeoff-state.service';
import { HotkeyModule } from 'angular2-hotkeys';
@NgModule({
  declarations: [AppComponent, NavHeaderComponent, CurentUserComponent],
  imports: [
    CommonModule,
    NgSelectModule,
    HttpClientModule,
    StoreModule.forRoot(notificationReducer, {
      metaReducers,
      runtimeChecks: {
        strictStateImmutability: false,
        strictActionImmutability: false,
        strictStateSerializability: false,
        strictActionSerializability: false,
      },
    }),
    EffectsModule.forRoot([DataPersistence, LoginEffects, SignalREffects, NotificationEffects]),
    SharedMepAuthenticateDataAccessModule.forRoot(mepLccAuthenticateDataAccessConfig),
    HcuiEstimatesFeatureModule,
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    HcuiEstimatesDataAccessModule.forRoot(estimatesConfig),
    SharedDrawingsDataAccessModule.forRoot(drawingsConfig),
    SharedAnnotationsDataAccessModule.forRoot(annotationsConfig),
      HotkeyModule.forRoot(),
    SharedAnnotationsFeatureModule,
    GainsightModule.forRoot({} as any), // TODO: add config
    MepfeatureModule.forRoot({} as any), //TODO: add config
    LoggerModule.forRoot({} as any), //TODO: add config
    TranslocoModule,
    AppRoutingModule,
    // intercept routes in store
    StoreRouterConnectingModule.forRoot(),
    // initilize DevTools -> Redux
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
  ],
  providers: [
    EstimatesGuard,
    translocoLoader,
    { provide: Window, useFactory: () => window },
    {
      provide: TRANSLOCO_CONFIG,
      useValue: defaultsTranslocoConfig as TranslocoConfig,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    { provide: EstimatesStateServiceInterface, useExisting: EstimatesStateService },
    { provide: DrawingsStateServiceInterface, useExisting: DrawingsStateService },
    { provide: DrawingsDataAccessStateServiceInterface, useExisting: DrawingsDataAccessStateService },
    { provide: DrawingsNavigationService, useExisting: NavigationService },
    { provide: SharedDrawingsDataAccessStateServiceInterface, useExisting: SharedDrawingsStateService },
    { provide: SharedAnnonationsStateServiceInterface, useExisting: SharedAnnotationStateService },
    { provide: CanvasStateServiceInterface, useExisting: CanvasStateService },
    { provide: TakeoffStateServiceInterface, useExisting: TakeoffStateService },
    NotificationsFacade,
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { TranslocoConfig, TranslocoModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { translocoLoader, defaultsTranslocoConfig } from './module-configs/transloco.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { estimatesConfig } from './module-configs/estimates.config'
import { scheduleItemConfig } from './module-configs/schedule-items.config'
import { EstimatesStateService } from './module-services/estimates-state.service';
import { ScheduleItemsStateService } from './module-services/schedule-items-state.service';
import { MepfeatureModule } from '@hcworkspace/mepfeature';
import { LoggerModule } from '@hcworkspace/logger';
import { HttpinterceptService } from './services/httpintercept.service';
import { NgSelectModule } from '@ng-select/ng-select';

import { mepLccAuthenticateDataAccessConfig } from './module-configs/mep-lcc-authenticate-data-access.config';
import { reducers, metaReducers } from './+state/app.reducer';
import * as env from '../environments/environment';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { LoginEffects } from './+state/login/login.effects';
import { NavHeaderComponent } from './nav-header/nav-header.component';
import { CurentUserComponent } from './curent-user/curent-user.component';

// TODO: these libraries shared with hcui are not in a shared scope
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared/mep-authenticate/data-access';
import { HcuiEstimatesDataAccessModule } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiMepLicenseDataAccessModule } from '@hcworkspace/hcui/mep-license/data-access';
import { HcuiEstimatesFeatureModule } from '@hcworkspace/hcui/estimates/feature';

import { StateService as EstimatesStateServiceInterface } from '@hcworkspace/hcui/estimates/feature';

import { ScheduleItemsModule } from '@hcworkspace/schedule-items';
import { StateService as ScheduleItemsStateServiceInterface } from '@hcworkspace/schedule-items';

@NgModule({
  declarations: [AppComponent, NavHeaderComponent, CurentUserComponent],
  imports: [
    CommonModule,
    NgSelectModule,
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
    HcuiEstimatesFeatureModule,
    HcuiMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    HcuiEstimatesDataAccessModule.forRoot(estimatesConfig),
    MepfeatureModule.forRoot({} as any), //TODO: add config
    LoggerModule.forRoot({} as any), //TODO: add config
    ScheduleItemsModule.forRoot(scheduleItemConfig),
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
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpinterceptService,
      multi: true,
    },

    { provide: EstimatesStateServiceInterface, useExisting: EstimatesStateService },
    { provide: ScheduleItemsStateServiceInterface, useExisting: ScheduleItemsStateService },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

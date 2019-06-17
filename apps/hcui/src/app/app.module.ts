import { LicenseModule } from '@hcworkspace/license';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DxPopoverModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/nx';
import { HttpClientModule } from '@angular/common/http';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ParentnavComponent } from './parentnav/parentnav.component';
import { StoreModule } from '@ngrx/store';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EstimatesModule } from '@hcworkspace/estimates';
import { AppRoutingModule } from './app-routing.module';
import { TakeoffModule } from '@hcworkspace/takeoff';
import { DrawingsModule, DrawingsFacade } from '@hcworkspace/drawings';
import { PersistModule, AuthFacade, EstimatesFacade } from '@hcworkspace/persist';
import { AdminpicklistModule } from '@hcworkspace/adminpicklist';
import { PicklistModule } from '@hcworkspace/picklist';
import { reducers, metaReducers } from './+state/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { drawingsConfig } from './module-configs/drawingsConfig';
import { TicksheetModule } from '@hcworkspace/ticksheet';
import { persistConfig } from './module-configs/persistConfig';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { DrawingsResolverService } from './services/drawings-resolver.service';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { CloseoutModule } from '@hcworkspace/closeout';
import { SocketsModule } from '@hcworkspace/sockets';
import { socketsConfig } from './module-configs/socketsConfig';
import { SummaryModule } from '@hcworkspace/summary';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { LoggerModule } from '@hcworkspace/logger';
import { loggerConfig } from './module-configs/loggerConfig';
import { summaryConfig } from './module-configs/summaryConfig';
import { HotkeyModule } from 'angular2-hotkeys';
import { utilsConfig } from './module-configs/utilsConfig';
import { StateService as SummaryStateService } from 'libs/summary/src/lib/application-services/state.service';
import { map } from 'rxjs/operators';
import { StateService as PickListStateService } from 'libs/picklist/src/lib/application-services/state.service';

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

@NgModule({
  declarations: [AppComponent, ParentnavComponent],
  providers: [
    DrawingsResolverService,
    {
      provide: SummaryStateService,
      useFactory: (estimatesFacade: EstimatesFacade,  authFacade: AuthFacade) => ({
        userId$: authFacade.userId$,
        selectedEstimateId$: estimatesFacade.selectedEstimates$.pipe(map(estimate => estimate.id))  
      }),
      deps: [EstimatesFacade, AuthFacade]
    },
    {
      provide: PickListStateService,
      useFactory: (drawingsFacade: DrawingsFacade) => ({
        areUploadedDrawings$: drawingsFacade.allDrawings$.pipe(map(drawings => drawings.length > 0))
      }),
      deps: [DrawingsFacade]
    }
  ],
  imports: [
    UtilsCommonModule.forRoot(utilsConfig),
    BrowserModule,
    HttpClientModule,
    DxPopoverModule,
    NxModule.forRoot(),
    HotkeyModule.forRoot(),
    AuthenticateModule,
    EstimatesModule,
    TakeoffModule,
    DrawingsModule.forRoot(drawingsConfig),
    TicksheetModule,
    AdminpicklistModule,
    SummaryModule.forRoot(summaryConfig),
    CloseoutModule,
    PicklistModule,
    SocketsModule.forRoot(socketsConfig),
    UiCommonModule,
    LoggerModule.forRoot(loggerConfig),
    PersistModule.forRoot(persistConfig),
    LicenseModule,
    StoreModule.forRoot (reducers, {metaReducers} ),
    EffectsModule.forRoot([OrchestrationEffects]),
    StoreRouterConnectingModule.forRoot(),
    // !env.production ? StoreDevtoolsModule.instrument() : [],
    StoreDevtoolsModule.instrument(), // I've turned this on full time because the new way of setting config values isn't getting production set correctly.
    // we'll have to revisit prior to release
    AppRoutingModule

  ],
  bootstrap: [AppComponent]
})
export class AppModule {}

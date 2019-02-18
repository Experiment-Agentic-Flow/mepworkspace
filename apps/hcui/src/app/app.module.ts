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
import { environment } from '../environments/environment';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EstimatesModule } from '@hcworkspace/estimates';
import { AccountModule } from '@hcworkspace/account';
import { AppRoutingModule } from './app-routing.module';
import { TakeoffModule } from '@hcworkspace/takeoff';
import { DrawingsModule } from '@hcworkspace/drawings';
import { MaterialModule } from '@hcworkspace/material';
import { PersistModule } from '@hcworkspace/persist';
import { ItemModule } from '@hcworkspace/item';
import { reducers, metaReducers } from './+state/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { drawingsConfig } from './module-configs/drawingsConfig';
import { TicksheetModule } from '@hcworkspace/ticksheet';
import { persistConfig } from './module-configs/persistConfig';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { EstimatesResolverService } from './services/estimates-resolver.service';
import { DrawingsResolverService } from './services/drawings-resolver.service';
import { RedirectGuard } from './services/redirect.guard';
import { BusyModule } from '@hcworkspace/busy';
import { CloseoutModule } from '@hcworkspace/closeout';
import { SummaryModule, PipingItemsComponent } from '@hcworkspace/summary';
import { PipingItemsResolverService } from './services/piping-items-resolver.service';


@NgModule({
  declarations: [AppComponent, ParentnavComponent],
  providers: [
    DrawingsResolverService,
    EstimatesResolverService,
    PipingItemsResolverService
  ],
  imports: [
    BusyModule,
    BrowserModule,
    HttpClientModule,
    DxPopoverModule,
    NxModule.forRoot(),
    AuthenticateModule,
    EstimatesModule,
    TakeoffModule,
    TicksheetModule,
    DrawingsModule.forRoot(drawingsConfig),
    TicksheetModule,
    AccountModule,
    MaterialModule,
    ItemModule,
    SummaryModule,
    CloseoutModule,
    PersistModule.forRoot(persistConfig),
    LicenseModule,
    StoreModule.forRoot (reducers, {metaReducers} ),
    EffectsModule.forRoot([OrchestrationEffects]),
    StoreRouterConnectingModule.forRoot(),
    !environment.production ? StoreDevtoolsModule.instrument() : [],
    AppRoutingModule 

  ],
  bootstrap: [AppComponent]
})
export class AppModule {}

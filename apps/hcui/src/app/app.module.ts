import { ticksheetConfig } from './module-configs/ticksheetConfig';
import { TicksheetModule } from './../../../../libs/ticksheet/src/lib/ticksheet.module';
import { LicenseModule } from '@hcworkspace/license';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DevExtremeModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/nx';
import { HttpClientModule } from '@angular/common/http';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ParentnavComponent } from './parentnav/parentnav.component';
import { PresentationModule } from '@hcworkspace/presentation';
import { StoreModule } from '@ngrx/store';
import { environment } from '../environments/environment';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { FormsModule } from '@angular/forms';
import { EstimatesModule } from '@hcworkspace/estimates';
import { AccountModule } from '@hcworkspace/account';
import { AppRoutingModule } from './app-routing.module';
import { licenseConfig } from './module-configs/licenseConfig';
import { credentialConfig } from './module-configs/credentialConfig';
import { estimateConfig } from './module-configs/estimateConfig';
import { TakeoffModule } from '@hcworkspace/takeoff';
import { takeoffConfig } from './module-configs/takeoffConfig';
import { DrawingsModule } from '@hcworkspace/drawings';
import { SettingsModule } from  '@hcworkspace/settings';
import { MaterialModule } from '@hcworkspace/material';
import { PersistModule } from '@hcworkspace/persist';
import { metaReducers, reducers } from './reducers/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { drawingsConfig } from './module-configs/drawingsConfig';


@NgModule({
  declarations: [AppComponent, ParentnavComponent],
  imports: [
    FormsModule,
    BrowserModule,
    HttpClientModule,
    DevExtremeModule,
    AppRoutingModule,
    NxModule.forRoot(),
    AuthenticateModule.forRoot(credentialConfig),
    EstimatesModule.forRoot(estimateConfig),
    TakeoffModule.forRoot(takeoffConfig),
    DrawingsModule.forRoot(drawingsConfig),
    TicksheetModule.forRoot(ticksheetConfig),
    AccountModule,
    SettingsModule,
    MaterialModule.forRoot(estimateConfig),
    PersistModule.forRoot(estimateConfig),
    LicenseModule.forRoot(licenseConfig),
    PresentationModule,
    StoreModule.forRoot (reducers, {metaReducers} ),
    EffectsModule.forRoot([]),
    StoreRouterConnectingModule.forRoot(),
    !environment.production ? StoreDevtoolsModule.instrument() : []
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}

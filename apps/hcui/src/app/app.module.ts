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
import { StoreModule, ActionReducer, MetaReducer  } from '@ngrx/store';
import { localStorageSync } from 'ngrx-store-localstorage';
// import { reducers } from '@hcworkspace/authenticate';
import { environment } from '../environments/environment';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { FormsModule } from '@angular/forms';
import { EstimatesModule } from '@hcworkspace/estimates';
import { AccountModule } from '@hcworkspace/account';
import { AppRoutingModule } from './app-routing.module';
import { licenseConfig } from './module-configs/licenseConfig';
import { credentialConfig } from './module-configs/CredentialConfig';
import { estimateConfig } from './module-configs/estimateConfig';
import { TakeoffModule } from '@hcworkspace/takeoff';
import { takeoffConfig } from './module-configs/takeoffConfig';
import { DrawingsModule } from '@hcworkspace/drawings';
import { SettingsModule } from  '@hcworkspace/settings';
import { MaterialModule } from '@hcworkspace/material';
import { metaReducers, reducers } from './reducers/app.reducer';
import { EffectsModule } from '@ngrx/effects';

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
    DrawingsModule,
    AccountModule,
    SettingsModule,
    MaterialModule.forRoot(estimateConfig),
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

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
<<<<<<< HEAD
import { estimateConfig } from './module-configs/estimateConfig';
=======
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c
import { TakeoffModule } from '@hcworkspace/takeoff';
import { DrawingsModule } from '@hcworkspace/drawings';
import { SettingsModule } from  '@hcworkspace/settings';
import { MaterialModule } from '@hcworkspace/material';
import { PersistModule } from '@hcworkspace/persist';
import { metaReducers, reducers } from './reducers/app.reducer';
import { EffectsModule } from '@ngrx/effects';
import { drawingsConfig } from './module-configs/drawingsConfig';
<<<<<<< HEAD

=======
import { TicksheetModule } from '@hcworkspace/ticksheet';
import { persistConfig } from './module-configs/persistConfig';
import { takeoffConfig } from './module-configs/takeoffConfig';
import { ticksheetConfig } from './module-configs/ticksheetConfig';
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c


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
    EstimatesModule,
    TakeoffModule.forRoot(takeoffConfig),
<<<<<<< HEAD
    DrawingsModule.forRoot(drawingsConfig),
=======
    TicksheetModule.forRoot(ticksheetConfig),
    DrawingsModule.forRoot(drawingsConfig),
    TicksheetModule,
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c
    AccountModule,
    SettingsModule,
    MaterialModule,
    PersistModule.forRoot(persistConfig),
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

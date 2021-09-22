import { AppRoutingModule } from './app-routing.module';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { CommonModule } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpInterceptService } from './services/httpintercept.service';

import { SharedMepLicenseV3DataAccessModule } from '@hcworkspace/shared/mep-license-v3/data-access';
import { SharedMepLicenseV3FeatureModule } from '@hcworkspace/shared/mep-license-v3/feature';
import { mepLicenseConfig } from './module-configs/mep-license.config';

import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared/mep-authenticate/data-access';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';


import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import * as env from '../environments/environment';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';


@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    CommonModule,
    HttpClientModule,
    AppRoutingModule,
    RouterModule.forRoot([]),
    StoreModule.forRoot({}, {}),
    EffectsModule.forRoot([DataPersistence]),
SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
     // initilize DevTools -> Redux
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    SharedMepLicenseV3FeatureModule,
    SharedMepLicenseV3DataAccessModule.forRoot(mepLicenseConfig),
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }

import { NgModule } from "@angular/core";
import { CommonModule, Location } from "@angular/common";
import { HttpModule } from "@angular/http";
import { HttpClientModule } from '@angular/common/http';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from "@angular/router";
import { StoreModule } from '@ngrx/store';
import { NxModule } from "@nrwl/nx";

import { AppModule, appRoutes } from "./app/AppModule";
import { AdminModule, adminRoutes } from "./admin/AdminModule";

import { AppStartupComponent } from "./AppStartupComponent";

import { reducers, metaReducers } from './+state/app.reducer';
import { RedirectGuard } from './redirect.guard';
import { AuthenticateModule, AuthguardService, LoginComponent } from '@hcworkspace/authenticate';
import { LicenseGuard } from "./license.guard";
import { PersistModule } from "@hcworkspace/persist";
import { persistConfig } from "./module-configs/persistConfig";
import { EffectsModule } from "@ngrx/effects";
import { OrchestrationEffects } from "./+state/orchestration.effects";

const browserWindow = window || {};
const env = browserWindow['__environment'] || {}

// Global libraries and extensions that are used throughout the application.

import * as $ from "jquery";
(<any>window).jQuery = $;
(<any>window).$ = $;
import "./common/extensions/ExtensionsModule";
import "./common/wijmo/extensions/CellRangeExtensions"
import { LegacyTwineConfigService } from "./legacyTwineConfig";
import { legacyTwineConfig } from "./module-configs/legacyTwineConfig";

import { LoggerModule } from '@hcworkspace/logger';
import { loggerConfig } from './module-configs/loggerConfig';

interface Account {
    name: string;
    id: string;
}

/**
 * This module handle application startup and directing the user to the correct
 * component to begin with.  The current options are:
 *
 * 1.   Default: Go to the main Twine application if an active account exists for the user.
 * 2.   /admin: Go to the Twine admin portal if an active account exists for the user.
 * (ED - 032119) #3 is no longer pertinent.
 * 3.   /selectaccount: Allows the user to select an active account if multiple are available.
 *      If the user does not have an active account, they will be directed here before being
 *      able to navigate anywhere else.
 */
@NgModule({
    imports: [
        BrowserModule,
        CommonModule,
        HttpModule,
        HttpClientModule,
        NxModule.forRoot(),
        AuthenticateModule,
        AppModule,
        AdminModule,
        PersistModule.forRoot(persistConfig),
        LoggerModule.forRoot(loggerConfig),
        StoreModule.forRoot (reducers, {metaReducers} ),
        EffectsModule.forRoot([OrchestrationEffects]),
        RouterModule.forRoot([
            { path: 'externalRedirect', component: RedirectGuard, canActivate: [RedirectGuard] },
            { path: 'login', component: LoginComponent },
            { path: 'login/:code', component: LoginComponent },
            { path: "admin", children: adminRoutes, canActivate: [AuthguardService, LicenseGuard] },
            { path: "", children: appRoutes, canActivate: [AuthguardService, LicenseGuard] },
            { path: "**", redirectTo: "" }
        ], {
            initialNavigation: 'enabled'
            //,enableTracing: true  // <-- debugging purposes only
        })
    ],
    declarations: [
        AppStartupComponent,
        RedirectGuard
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
    ],
    providers: [
        RedirectGuard,
        {
            provide: LegacyTwineConfigService,
            useValue: legacyTwineConfig
          }
    ],
    bootstrap: [AppStartupComponent]
})
export class AppStartupModule {

    constructor(
        location: Location,) {
        console.log(`TWINE Startup Module loaded.`);
        console.log(`Root Url= ${location.prepareExternalUrl("")}`);
        console.log(`lang=${window.navigator.language}`);
    }
}

export function getBaseUrl() {
    return document.getElementsByTagName('base')[0].href;
}

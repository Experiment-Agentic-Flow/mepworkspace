import { NgModule } from "@angular/core";
import { CommonModule, Location } from "@angular/common";
import { HttpModule } from "@angular/http";
import { HttpClientModule } from '@angular/common/http';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, PreloadAllModules } from "@angular/router";
import { AppStartupComponent } from "./AppStartupComponent";

// Global libraries and extensions that are used throughout the application.

import * as $ from "jquery";
(<any>window).jQuery = $;
(<any>window).$ = $;
import "./common/extensions/ExtensionsModule";
import "./common/wijmo/extensions/CellRangeExtensions"
import { RequireAccountGuard } from "./RequireAccountGuard";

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
        RouterModule.forRoot([
            { path: "selectaccount", loadChildren: "./accountselect/AccountSelectModule#AccountSelectModule" },
            { path: "admin", loadChildren: "./admin/AdminModule#AdminModule", canLoad: [RequireAccountGuard] },
            { path: "", loadChildren: "./app/AppModule#AppModule", canLoad: [RequireAccountGuard] },
            { path: "**", redirectTo: "" }
        ], {
            initialNavigation: 'enabled'
            //,enableTracing: true  // <-- debugging purposes only
        })
    ],
    declarations: [
        AppStartupComponent
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
    ],
    providers: [
        { provide: 'BASE_URL', useFactory: getBaseUrl }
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

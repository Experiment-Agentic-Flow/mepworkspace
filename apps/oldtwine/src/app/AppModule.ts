import { NgModule } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser"
import { CommonModule, Location } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpModule } from "@angular/http";
import { HttpClientModule } from "@angular/common/http";
import { MatIconModule, MatIconRegistry } from "@angular/material";
import { RouterModule } from "@angular/router";

import { CommonComponentsModule } from "../common/components/CommonComponentsModule";
import { TwineCommonModule } from "libs/twine-libraries/src/lib/common/twine-common.module";

import { WijmoLicensing } from "./WijmoLicensing";
import { WjGridModule } from "wijmo/wijmo.angular2.grid";
import { WjInputModule } from "wijmo/wijmo.angular2.input";
import { WjChartModule } from "wijmo/wijmo.angular2.chart";

import { AppComponent } from "./AppComponent";
import { AppLocComponent } from "./AppLocComponent";
import { HeaderComponent } from "./shared/HeaderComponent";
import { UserComponent } from "./shared/UserComponent";
import { UserProfileComponent, SafePipe } from "./shared/UserProfileComponent";
import { NavMenuComponent } from "./shared/NavMenuComponent";
import { SettingsComponent } from "./settings/SettingsComponent"

import { SettingsManager } from "../common/settings/SettingsManager";

import { CommonSvgIconCollection } from "./images/CommonSvgIconCollection";
import { NavigationSvgIconCollection } from "./images/NavigationSvgIconCollection";
import { WizardSvgIconCollection } from "./images/WizardSvgIconCollection";

import { DashboardModule, dashboardRoutes } from "./dashboard/DashboardModule";
import { EstimatingModule, estimatingRoutes,  } from "./estimating/EstimatingModule";
import { LibrariesModule } from "./libraries/LibrariesModule";
import { CostHistoryModule, costHistoryRoutes } from "./costhistory/CostHistoryModule";
import { TwineLibrariesModule, librariesRoutes } from '@hcworkspace/twine-libraries';
import { TwinePersistModule, CostLibraryData } from '@hcworkspace/twine-persist';

// For development experimentation.
import { SandBoxModule } from "./sandbox/SandBoxModule";
import { HttpClientInMemoryWebApiModule } from "angular-in-memory-web-api";

declare var require: any;

export const appRoutes = [
    {
        path: "", component: AppComponent,
        children: [
            { path: "", redirectTo: "dashboard", pathMatch: "full" },
            { path: "dashboard", children:  dashboardRoutes },
            { path: "projects", children: estimatingRoutes },
            // { path: "libraries", children: librariesRoutes },
            { path: "libraries", children: [...librariesRoutes] },
            { path: "costhistory", children: costHistoryRoutes },
            { path: "settings", component: SettingsComponent },
            { path: "user-profile", component: UserProfileComponent },
            { path: "**", redirectTo: "" }
        ]
    },
    { path: "**", redirectTo: "dashboard" }
]

@NgModule({
    imports: [
        CommonModule,
        HttpModule,
        HttpClientModule,
        HttpClientInMemoryWebApiModule.forRoot(CostLibraryData, {delay: 0, passThruUnknownUrl: true}),
        FormsModule,
        RouterModule,
        // Other
        MatIconModule,
        TwineCommonModule,
        CommonComponentsModule,
        // Wijmo
        WjChartModule,
        WjGridModule,
        WjInputModule,
        // Twine Modules
        DashboardModule,
        EstimatingModule,
        LibrariesModule,
        CostHistoryModule,
        TwineLibrariesModule,
        TwinePersistModule
    ],
    declarations: [
        AppComponent,
        AppLocComponent,
        HeaderComponent,
        UserComponent,
        UserProfileComponent,
        SafePipe,
        NavMenuComponent,
        SettingsComponent
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
    ],
    bootstrap: [AppComponent]
})
export class AppModule {
    constructor(
        location: Location,
        settingsManager: SettingsManager,
        sanitizer: DomSanitizer,
        iconRegistry: MatIconRegistry) {

        console.log(`TWINE App Module loaded.`);
        console.log(`Root Url= ${location.prepareExternalUrl("")}`);
        console.log(`lang=${window.navigator.language}`);

        WijmoLicensing.applyLicense();

        // Register all SVG icons with Angular Material library.
        CommonSvgIconCollection.register(iconRegistry, sanitizer);
        NavigationSvgIconCollection.register(iconRegistry, sanitizer);
        WizardSvgIconCollection.register(iconRegistry, sanitizer);

        // Let child modules register setting types before loading settings
        settingsManager.load();
    }
}

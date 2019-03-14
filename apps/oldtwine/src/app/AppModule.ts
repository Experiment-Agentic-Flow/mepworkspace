import { NgModule } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser"
import { CommonModule, Location } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpModule } from "@angular/http";
import { HttpClientModule } from "@angular/common/http";
import { MatIconModule, MatIconRegistry } from "@angular/material";

import { CommonComponentsModule } from "../common/components/CommonComponentsModule";

import { WijmoLicensing } from "./WijmoLicensing";
import { WjGridModule } from "wijmo/wijmo.angular2.grid";
import { WjInputModule } from "wijmo/wijmo.angular2.input";
import { WjChartModule } from "wijmo/wijmo.angular2.chart";

import { AppRoutingModule } from "./AppRoutingModule";

import { AppComponent } from "./AppComponent";
import { AppLocComponent } from "./AppLocComponent";
import { HeaderComponent } from "./shared/HeaderComponent";
import { UserComponent } from "./shared/UserComponent";
import { UserProfileComponent, SafePipe } from "./shared/UserProfileComponent";
import { NavMenuComponent } from "./shared/NavMenuComponent";
import { SettingsComponent } from "./settings/SettingsComponent"
import { ComboTitleModule } from "../common/components/combotitle/ComboTitleModule";

import { SettingsManager } from "../common/settings/SettingsManager";

import { CommonSvgIconCollection } from "./images/CommonSvgIconCollection";
import { NavigationSvgIconCollection } from "./images/NavigationSvgIconCollection";
import { WizardSvgIconCollection } from "./images/WizardSvgIconCollection";

// For development experimentation.
import { SandBoxModule } from "./sandbox/SandBoxModule";

declare var require: any;

@NgModule({
    imports: [
        CommonModule,
        HttpModule,
        HttpClientModule,
        FormsModule,
        // Other
        MatIconModule,
        ComboTitleModule,
        CommonComponentsModule,
        // Wijmo
        WjChartModule,
        WjGridModule,
        WjInputModule,
        // Routes
        AppRoutingModule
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

import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { SettingsManager } from "../../common/settings/SettingsManager";
import { DashboardComponent } from "./DashboardComponent";
import { CommonComponentsModule } from "../../common/components/CommonComponentsModule";
import { TwineCommonModule } from "libs/twine-libraries/src/lib/common/twine-common.module";

export const dashboardRoutes = [
    { path: "", component: DashboardComponent },
    { path: "**", redirectTo: "" }
];

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        TwineCommonModule,
        CommonComponentsModule,
        RouterModule
    ],
    declarations: [
        DashboardComponent
    ],
    exports: [
    ],
    bootstrap: [
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
    ]
})
export class DashboardModule {
    constructor(settingsManager: SettingsManager) {
        // Register this module's setting types
        // TODO: Others
    }
}

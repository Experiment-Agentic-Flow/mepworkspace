import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

//import { DashboardRoutingModule } from "app/dashboard/DashboardRoutingModule";
//import { EstimatingRoutingModule } from "app/estimating/EstimatingRoutingModule";
//import { LibrariesRoutingModule } from "app/libraries/LibrariesRoutingModule";
//import { CostHistoryRoutingModule } from "app/costhistory/CostHistoryRoutingModule";

import { AppComponent } from "app/AppComponent";
import { SettingsComponent } from "app/settings/SettingsComponent";
import { UserProfileComponent } from "app/shared/UserProfileComponent";

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: "", component: AppComponent,
                children: [
                    { path: "", redirectTo: "dashboard", pathMatch: "full" },
                    { path: "dashboard", loadChildren:  "./dashboard/DashboardRoutingModule#DashboardRoutingModule"},
                    { path: "projects", loadChildren: "./estimating/EstimatingRoutingModule#EstimatingRoutingModule" },
                    { path: "libraries", loadChildren: "./libraries/LibrariesRoutingModule#LibrariesRoutingModule" },
                    { path: "costhistory", loadChildren: "./costhistory/CostHistoryRoutingModule#CostHistoryRoutingModule" },
                    { path: "settings", component: SettingsComponent },
                    { path: "user-profile", component: UserProfileComponent },
                    { path: "**", redirectTo: "" }
                ]
            },
            { path: "**", redirectTo: "dashboard" }
        ])
    ],
    exports: [
        RouterModule
    ]
})
export class AppRoutingModule { }

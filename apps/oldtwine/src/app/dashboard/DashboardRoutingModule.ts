import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";
import { DashboardComponent } from "./DashboardComponent";
import { DashboardModule } from "./DashboardModule";

@NgModule({
    imports: [
        DashboardModule,
        RouterModule.forChild([
            { path: "", component: DashboardComponent },
            { path: "**", redirectTo: "" }
        ])
    ],
    exports: [
        RouterModule
    ]
})
export class DashboardRoutingModule {
}

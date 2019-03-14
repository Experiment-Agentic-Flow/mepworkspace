import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";

import { CostHistoryComponent } from "./CostHistoryComponent";
import { CostHistoryModule } from "./CostHistoryModule";

@NgModule({
    imports: [
        CostHistoryModule,
        RouterModule.forChild([
            { path: "", component: CostHistoryComponent },
            { path: "**", redirectTo: "" }
        ])
    ],
    exports: [
        RouterModule
    ]
})
export class CostHistoryRoutingModule {
}

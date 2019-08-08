import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { MatIconModule } from "@angular/material/icon";

import { CommonComponentsModule } from "../../common/components/CommonComponentsModule";

import { CostHistoryComponent } from "./CostHistoryComponent";

export const costHistoryRoutes = [
    { path: "", component: CostHistoryComponent },
    { path: "**", redirectTo: "" }
];

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        CommonComponentsModule,
        RouterModule
    ],
    declarations: [
        CostHistoryComponent
    ],
    exports: [
    ],
    bootstrap: [
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
    ]
})
export class CostHistoryModule {}

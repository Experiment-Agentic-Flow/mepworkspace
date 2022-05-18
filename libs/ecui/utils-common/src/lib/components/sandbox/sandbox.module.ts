
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";

import { SandBoxComponent } from "./sandbox.component";

@NgModule({
    imports: [
        RouterModule.forChild([
            { path: "sandbox", component: SandBoxComponent },
        ]),
        CommonModule,
        FormsModule
    ],
    declarations: [
        SandBoxComponent
    ],
    exports: [
        SandBoxComponent
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
    ]
})
export class SandBoxModule {}

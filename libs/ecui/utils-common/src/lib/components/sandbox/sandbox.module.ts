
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
    ]
})
export class SandBoxModule {}

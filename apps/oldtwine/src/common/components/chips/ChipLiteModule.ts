import { NgModule } from "@angular/core"
import { CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material";

import { ChipLiteComponent } from "./ChipLiteComponent";
import { ChipLiteDeleteComponent } from "./ChipLiteDeleteComponent";
import { ChipLiteSelectComponent } from "./ChipLiteSelectComponent";

@NgModule({
    imports: [
        CommonModule,
        MatIconModule
    ],
    declarations: [
        ChipLiteComponent,
        ChipLiteDeleteComponent,
        ChipLiteSelectComponent
    ],
    exports: [
        ChipLiteComponent,
        ChipLiteDeleteComponent,
        ChipLiteSelectComponent
    ]
})
export class ChipLiteModule {

}

import { NgModule } from "@angular/core"
import { CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material/icon";
import { ChipLiteComponent } from "./chip-lite.component/chip-lite.component";
import { ChipLiteDeleteComponent } from "./chip-lite-delete.component/chip-lite-delete.component";
import { ChipLiteSelectComponent } from "./chip-lite-select.component/chip-lite-select.component";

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

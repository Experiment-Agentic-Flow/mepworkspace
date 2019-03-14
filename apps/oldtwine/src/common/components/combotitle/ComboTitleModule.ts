import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material";

import { ComboTitleComponent } from "./ComboTitleComponent";

/**
 * A modules that adds support for inline svg images using the 'svg-icon' tag.
 */
@NgModule({
    imports: [
        CommonModule,
        MatIconModule
    ],
    exports: [
        ComboTitleComponent
    ],
    declarations: [
        ComboTitleComponent
    ]
})
export class ComboTitleModule {}

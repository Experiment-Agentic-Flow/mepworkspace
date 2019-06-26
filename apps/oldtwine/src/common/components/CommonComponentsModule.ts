
import { NgModule } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material"
import { RouterModule } from "@angular/router"

import { TwineCommonModule } from "libs/twine-libraries/src/lib/common/twine-common.module";

import { AutoCompleteComponent } from "./AutoCompleteComponent"
import { BannerComponent } from "../../common/banner/BannerComponent"
import { BaseComboComponent } from "./BaseComboComponent"
import { PlusMinusTextInputComponent } from "./PlusMinusTextInputComponent"
import { TwineLocComponent } from "./TwineLocComponent"
import { UserAvatarComponent } from "./UserAvatarComponent"
import { WaitingTextComponent } from "./WaitingTextComponent";
import { SortingColumnHeaderComponent } from './SortingColumnHeaderComponent'

// This module defines the components that make up the spreadsheet's context menu.
@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        RouterModule,
        TwineCommonModule
    ],
    declarations: [
        AutoCompleteComponent,
        BannerComponent,
        BaseComboComponent,
        PlusMinusTextInputComponent,
        SortingColumnHeaderComponent,
        TwineLocComponent,
        UserAvatarComponent,
        WaitingTextComponent
    ],
    exports: [
        AutoCompleteComponent,
        BannerComponent,
        BaseComboComponent,
        PlusMinusTextInputComponent,
        SortingColumnHeaderComponent,
        TwineLocComponent,
        UserAvatarComponent,
        WaitingTextComponent
    ],
    bootstrap: [
    ]
})
export class CommonComponentsModule { }

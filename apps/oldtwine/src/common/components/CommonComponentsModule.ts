
import { NgModule } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material"
import { RouterModule } from "@angular/router"

import { TwineCommonModule } from "libs/twine-libraries/src/lib/common/twine-common.module";

import { AutoCompleteComponent } from "./AutoCompleteComponent"
import { BannerComponent } from "../../common/banner/BannerComponent"
import { BaseComboComponent } from "./BaseComboComponent"
import { FilterComboBoxComponent } from "./FilterComboBoxComponent"
import { FilterComponent } from "./FilterComponent"
import { PlusMinusTextInputComponent } from "./PlusMinusTextInputComponent"
import { SnackbarComponent } from "../../common/snackbar/SnackbarComponent"
import { TwineLocComponent } from "./TwineLocComponent"
import { UserAvatarComponent } from "./UserAvatarComponent"
import { WaitingTextComponent } from "./WaitingTextComponent";
import { SortingColumnHeaderComponent } from './SortingColumnHeaderComponent'

// TODO: Should directives go in their own module?  Should we just make a CommonModule instead of CommonComponentsModule?
import { ClickOnEnterDirective } from "../directives/ClickOnEnterDirective";
import { ClickOnKeysDirective } from "../../common/directives/ClickOnKeysDirective";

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
        ClickOnEnterDirective,
        ClickOnKeysDirective,
        FilterComboBoxComponent,
        FilterComponent,
        PlusMinusTextInputComponent,
        SnackbarComponent,
        SortingColumnHeaderComponent,
        TwineLocComponent,
        UserAvatarComponent,
        WaitingTextComponent
    ],
    exports: [
        AutoCompleteComponent,
        BannerComponent,
        BaseComboComponent,
        ClickOnEnterDirective,
        ClickOnKeysDirective,
        FilterComboBoxComponent,
        FilterComponent,
        PlusMinusTextInputComponent,
        SnackbarComponent,
        SortingColumnHeaderComponent,
        TwineLocComponent,
        UserAvatarComponent,
        WaitingTextComponent
    ],
    bootstrap: [
    ]
})
export class CommonComponentsModule { }


import { NgModule } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material"
import { RouterModule } from "@angular/router"

import { TwineCommonModule } from "libs/twine-libraries/src/lib/common/twine-common.module";

import { AttributeListPanelComponent, Attribute } from "./containers/AttributeListPanelComponent"
import { AutoCompleteComponent } from "./AutoCompleteComponent"
import { BannerComponent } from "../../common/banner/BannerComponent"
import { BaseComboComponent } from "./BaseComboComponent"
import { ComboBoxComponent } from "./ComboBoxComponent"
import { CustomCheckBoxComponent } from "./CustomCheckBoxComponent"
import { DataEntryComponent } from "./DataEntryComponent"
import { ErrorMessagesComponent } from "./ErrorMessagesComponent"
import { ExpandoRowComponent } from "../../../../../libs/twine-libraries/src/lib/common/expando-row/expando-row.component";
import { FilterComboBoxComponent } from "./FilterComboBoxComponent"
import { FilterComponent } from "./FilterComponent"
import { PlusMinusTextInputComponent } from "./PlusMinusTextInputComponent"
import { SidePanelComponent } from "../../common/components/containers/SidePanelComponent";
import { SnackbarComponent } from "../../common/snackbar/SnackbarComponent"
import { TabComponent, TabsComponent } from "./TabsComponent";
import { InputLabelComponent } from "./InputLabelComponent"
import { TextInputComponent } from "./TextInputComponent"
import { TextInputErrorComponent } from "./TextInputErrorComponent"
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
        Attribute,
        AttributeListPanelComponent,
        AutoCompleteComponent,
        BannerComponent,
        BaseComboComponent,
        ClickOnEnterDirective,
        ClickOnKeysDirective,
        ComboBoxComponent,
        CustomCheckBoxComponent,
        DataEntryComponent,
        ErrorMessagesComponent,
        ExpandoRowComponent,
        FilterComboBoxComponent,
        FilterComponent,
        PlusMinusTextInputComponent,
        SidePanelComponent,
        SnackbarComponent,
        TabComponent,
        TabsComponent,
        InputLabelComponent,
        TextInputComponent,
        TextInputErrorComponent,
        SortingColumnHeaderComponent,
        TwineLocComponent,
        UserAvatarComponent,
        WaitingTextComponent
    ],
    exports: [
        Attribute,
        AttributeListPanelComponent,
        AutoCompleteComponent,
        BannerComponent,
        BaseComboComponent,
        ClickOnEnterDirective,
        ClickOnKeysDirective,
        ComboBoxComponent,
        CustomCheckBoxComponent,
        DataEntryComponent,
        ErrorMessagesComponent,
        ExpandoRowComponent,
        FilterComboBoxComponent,
        FilterComponent,
        PlusMinusTextInputComponent,
        SidePanelComponent,
        SnackbarComponent,
        TabComponent,
        TabsComponent,
        InputLabelComponent,
        TextInputComponent,
        TextInputErrorComponent,
        SortingColumnHeaderComponent,
        TwineLocComponent,
        UserAvatarComponent,
        WaitingTextComponent
    ],
    bootstrap: [
    ]
})
export class CommonComponentsModule { }

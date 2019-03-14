
import { NgModule } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material"
import { RouterModule } from "@angular/router"

//import { BreadcrumbComponent } from './BreadcrumbComponent'
import { AttributeListPanelComponent, Attribute } from "./containers/AttributeListPanelComponent"
import { AutoCompleteComponent } from "./AutoCompleteComponent"
import { BannerComponent } from "../../common/banner/BannerComponent"
import { BaseComboComponent } from "./BaseComboComponent"
import { BsComboBoxComponent } from "./BsComboBoxComponent"
import { BsDropdownComponent } from "./BsDropdownComponent"
import { ComboBoxComponent } from "./ComboBoxComponent"
import { CustomCheckBoxComponent } from "./CustomCheckBoxComponent"
import { DataEntryComponent } from "./DataEntryComponent"
import { ErrorMessagesComponent } from "./ErrorMessagesComponent"
import { ExpandoRowContainerComponent } from "./containers/ExpandoRowContainerComponent";
import { FilterComboBoxComponent } from "./FilterComboBoxComponent"
import { FilterComponent } from "./FilterComponent"
import { IconButtonComponent } from "./buttons/IconButtonComponent"
import { MoreMenuComponent } from "../../common/components/MoreMenuComponent";
import { PlusMinusTextInputComponent } from "./PlusMinusTextInputComponent"
import { PrimaryButtonComponent } from "./buttons/PrimaryButtonComponent"
import { SecondaryButtonComponent } from "./buttons/SecondaryButtonComponent"
import { SectionHeaderContainerComponent } from "./containers/SectionHeaderContainerComponent"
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

// Experiment
import { ReactiveFormsModule } from '@angular/forms'
import { InputRefDirective } from './reactive/InputRefDirective'
import { TextInput1Component } from './reactive/TextInput1Component'
import { TestFormComponent } from './reactive/TestFormComponent'
import { ClickOnKeysDirective } from "../../common/directives/ClickOnKeysDirective";

// This module defines the components that make up the spreadsheet's context menu.
@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        RouterModule,
        ReactiveFormsModule
    ],
    declarations: [
        //BreadcrumbComponent,
        Attribute,
        AttributeListPanelComponent,
        AutoCompleteComponent,
        BannerComponent,
        BaseComboComponent,
        BsComboBoxComponent,
        BsDropdownComponent,
        ClickOnEnterDirective,
        ClickOnKeysDirective,
        ComboBoxComponent,
        CustomCheckBoxComponent,
        DataEntryComponent,
        ErrorMessagesComponent,
        ExpandoRowContainerComponent,
        FilterComboBoxComponent,
        FilterComponent,
        IconButtonComponent,
        MoreMenuComponent,
        PlusMinusTextInputComponent,
        PrimaryButtonComponent,
        SecondaryButtonComponent,
        SectionHeaderContainerComponent,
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
        WaitingTextComponent,
        InputRefDirective,
        TextInput1Component,
        TestFormComponent
    ],
    exports: [
        //BreadcrumbComponent,
        Attribute,
        AttributeListPanelComponent,
        AutoCompleteComponent,
        BannerComponent,
        BaseComboComponent,
        BsComboBoxComponent,
        BsDropdownComponent,
        ClickOnEnterDirective,
        ClickOnKeysDirective,
        ComboBoxComponent,
        CustomCheckBoxComponent,
        DataEntryComponent,
        ErrorMessagesComponent,
        ExpandoRowContainerComponent,
        FilterComboBoxComponent,
        FilterComponent,
        IconButtonComponent,
        MoreMenuComponent,
        PlusMinusTextInputComponent,
        PrimaryButtonComponent,
        SecondaryButtonComponent,
        SectionHeaderContainerComponent,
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
        WaitingTextComponent,
        InputRefDirective,
        TextInput1Component,
        TestFormComponent
    ],
    bootstrap: [
    ]
})
export class CommonComponentsModule { }

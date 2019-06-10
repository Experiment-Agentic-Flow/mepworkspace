import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule} from '@angular/material'
import { RouterModule } from '@angular/router';
// ReactiveFormsModule is experiment for reactive component and its form
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ChipLiteModule } from "./chips/chip-lite.module";

import { AttributeListPanelComponent, Attribute } from "./attribute-list-panel/attribute-list-panel.component";
import { BaseComboComponent } from './combobox/BaseComboComponent';
import { BreadcrumbComponent } from './breadcrumb/BreadcrumbComponent';
import { BsComboBoxComponent } from './BsComboBoxComponent';
import { BsDropdownComponent } from './BsDropdownComponent';
import { CheckBoxComboBoxComponent } from './combobox/CheckBoxComboBoxComponent';
import { ClickOnEnterDirective } from './directives/click-on/click-on-enter.directive';
import { ClickOnKeysDirective } from './directives/click-on/click-on-keys.directive';
import { ComboBoxComponent } from './combobox/ComboBoxComponent';
import { ComboTitleComponent } from './combotitle/combo-title.component';
import { CustomCheckBoxComponent } from './checkbox/CustomCheckBoxComponent';
import { DataEntryComponent } from './DataEntryComponent';
import { ErrorMessagesComponent } from './errormessages/ErrorMessagesComponent';
import { ExpandoRowComponent } from "./expando-row/expando-row.component";
import { FilterComboBoxComponent } from "./filters/filter-combobox-component"
import { FilterComponent } from "./filters/filter-component"
import { IconButtonComponent } from './buttons/IconButtonComponent';
import { InputLabelComponent } from './inputlabel/InputLabelComponent';
import { InputRefDirective } from './reactive/InputRefDirective'
import { MoreMenuComponent } from "./MoreMenuComponent";
import { PrimaryButtonComponent } from './buttons/PrimaryButtonComponent';
import { SecondaryButtonComponent } from './buttons/SecondaryButtonComponent';
import { SectionHeaderComponent } from './section-header/section-header.component';
import { SidePanelComponent } from './side-panel/side-panel.component';
import { SizeToParentDirective } from './directives/size-to-parent.directive';
import { SnackbarComponent } from "./snackbar/SnackbarComponent"
import { TabComponent, TabsComponent } from './tabs/TabsComponent';
import { TestFormComponent } from './reactive/TestFormComponent'
import { TextInput1Component } from './reactive/TextInput1Component'
import { TextInputComponent } from './textinput/TextInputComponent';
import { TextInputErrorComponent } from './textinput/TextInputErrorComponent';

@NgModule({
  imports: [
    CommonModule,
    MatIconModule,
    FormsModule,
    RouterModule,
    ReactiveFormsModule,
    ChipLiteModule
  ],
  declarations: [
    Attribute,
    AttributeListPanelComponent,
    BaseComboComponent,
    BreadcrumbComponent,
    BsComboBoxComponent,
    BsDropdownComponent,
    CheckBoxComboBoxComponent,
    ClickOnEnterDirective,
    ClickOnKeysDirective,
    ComboBoxComponent,
    ComboTitleComponent,
    CustomCheckBoxComponent,
    DataEntryComponent,
    ErrorMessagesComponent,
    ExpandoRowComponent,
    FilterComboBoxComponent,
    FilterComponent,
    IconButtonComponent,
    InputLabelComponent,
    InputRefDirective,
    MoreMenuComponent,
    PrimaryButtonComponent,
    SecondaryButtonComponent,
    SectionHeaderComponent,
    SidePanelComponent,
    SizeToParentDirective,
    SnackbarComponent,
    TabComponent,
    TabsComponent,
    TestFormComponent,
    TextInput1Component,
    TextInputComponent,
    TextInputErrorComponent
  ],
  exports: [
    ChipLiteModule,
    Attribute,
    AttributeListPanelComponent,
    BreadcrumbComponent,
    BsComboBoxComponent,
    BsDropdownComponent,
    CheckBoxComboBoxComponent,
    BaseComboComponent,
    ComboBoxComponent,
    ComboTitleComponent,
    CustomCheckBoxComponent,
    DataEntryComponent,
    ErrorMessagesComponent,
    ExpandoRowComponent,
    FilterComboBoxComponent,
    FilterComponent,
    IconButtonComponent,
    InputLabelComponent,
    InputRefDirective,
    MoreMenuComponent,
    PrimaryButtonComponent,
    SecondaryButtonComponent,
    SectionHeaderComponent,
    SidePanelComponent,
    SnackbarComponent,
    TabComponent,
    TabsComponent,
    TestFormComponent,
    TextInput1Component,
    TextInputComponent,
    TextInputErrorComponent
  ]
})
export class TwineCommonModule { }

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
// ReactiveFormsModule is experiment for reactive component and its form
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ChipLiteModule } from "./chips/chip-lite.module";
import { TwineCommonDirectivesModule } from './directives/twine-common-directives.module';
import { TwineCommonSimpleControlsModule } from './simple-controls/twine-common-simple-controls.module';
import { TwineDataSourcesModule } from './data-sources/twine-data-sources.module';

import { AttributeListPanelComponent, Attribute } from "./attribute-list-panel/attribute-list-panel.component";
import { AutoCompleteComponent } from './AutoCompleteComponent';
import { BaseComboComponent } from './combobox/BaseComboComponent';
import { BreadcrumbComponent } from './breadcrumb/BreadcrumbComponent';
import { BsComboBoxComponent } from './BsComboBoxComponent';
import { BsHierarchicalComboBoxComponent } from './BsHierarchicalComboBoxComponent';
import { BsCheckBoxComboBoxComponent } from './BsCheckBoxComboBoxComponent';
import { BsDropdownComponent } from './BsDropdownComponent';
import { CheckBoxComboBoxComponent } from './combobox/CheckBoxComboBoxComponent';
import { ComboBoxComponent } from './combobox/ComboBoxComponent';
import { ComboTitleComponent } from './combotitle/combo-title.component';
import { CustomCheckBoxComponent } from './checkbox/CustomCheckBoxComponent';
import { DataEntryComponent } from './DataEntryComponent';
import { ErrorMessagesComponent } from './errormessages/ErrorMessagesComponent';
import { ExpandoRowComponent } from "./expando-row/expando-row.component";
import { FilterComboBoxComponent } from "./filters/filter-combobox-component"
import { FilterComponent } from "./filters/filter-component"
import { FilterConditionComponent } from './filters/filter-condition-component';
import { IconButtonComponent } from './buttons/IconButtonComponent';
import { InputLabelComponent } from './inputlabel/InputLabelComponent';
import { InputRefDirective } from './reactive/InputRefDirective';
import { MoreMenuComponent } from "./MoreMenuComponent";
import { PrimaryButtonComponent } from './buttons/PrimaryButtonComponent';
import { SecondaryButtonComponent } from './buttons/SecondaryButtonComponent';
import { SectionHeaderComponent } from './section-header/section-header.component';
import { SidePanelComponent } from './side-panel/side-panel.component';
import { SnackbarComponent } from "./snackbar/SnackbarComponent"
import { TabComponent, TabsComponent } from './tabs/TabsComponent';
import { TestFormComponent } from './reactive/TestFormComponent'
import { TextInput1Component } from './reactive/TextInput1Component'
import { TextInputComponent } from './textinput/TextInputComponent';
import { TextInputErrorComponent } from './textinput/TextInputErrorComponent';
import { PlusMinusTextInputComponent } from './PlusMinusTextInputComponent';
import { RibbonBarComponent } from './ribbonbar/ribbonbar.component';
import { ToolGroupComponent } from "./ribbonbar/ToolGroupComponent";
import { RibbonItemComponent } from "./ribbonbar/RibbonItemComponent"
import { RibbonButtonComponent } from "./ribbonbar/RibbonButtonComponent"
import { RibbonDropDownComponent } from "./ribbonbar/RibbonDropDownComponent"
import { RibbonColorPickerComponent } from "./ribbonbar/RibbonColorComponent"
import { MoreComponent } from "./ribbonbar/MoreComponent"
import { BsSimpleModalComponent } from "./modals/bs-simple-modal.component"
import { BsConfirmModalComponent } from "./modals/bs-confirm-modal.component"
import { WaitingTextComponent } from "./WaitingTextComponent";
import { HeaderComponent } from "./HeaderComponent";
import { UserAvatarComponent } from "./UserAvatarComponent";
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SpinnerComponent } from './spinner/spinner.component';
import { BsComponentModalComponent } from './modals/bs-component-modal.component';
import { CreationWizardComponent } from './creation-wizard/creation-wizard.component';
import { NonDeletedPipe } from './pipes/pipe';
import { SearchComponent } from './search/search.component';
import { FieldListDropdownComponent } from './FieldListDropdownComponent';
import { FieldListComponent } from './field-list/field-list.component';
import { SearchPipe } from './pipes/search.pipe';

@NgModule({
  imports: [
    CommonModule,
    MatIconModule,
    FormsModule,
    RouterModule,
    ReactiveFormsModule,
    ChipLiteModule,
    TwineCommonDirectivesModule,
    TwineDataSourcesModule,
    TwineCommonSimpleControlsModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    Attribute,
    AttributeListPanelComponent,
    BaseComboComponent,
    BreadcrumbComponent,
    BsComboBoxComponent,
    BsHierarchicalComboBoxComponent,
    AutoCompleteComponent,
    BsCheckBoxComboBoxComponent,
    BsDropdownComponent,
    BsSimpleModalComponent,
    BsConfirmModalComponent,
    CheckBoxComboBoxComponent,
    ComboBoxComponent,
    ComboTitleComponent,
    CustomCheckBoxComponent,
    DataEntryComponent,
    ErrorMessagesComponent,
    ExpandoRowComponent,
    FilterComboBoxComponent,
    FilterComponent,
    FilterConditionComponent,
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
    TextInputErrorComponent,
    PlusMinusTextInputComponent,
    RibbonBarComponent,
    ToolGroupComponent,
    RibbonItemComponent,
    RibbonButtonComponent,
    RibbonDropDownComponent,
    RibbonColorPickerComponent,
    MoreComponent,
    WaitingTextComponent,
    HeaderComponent,
    UserAvatarComponent,
    SpinnerComponent,
    BsComponentModalComponent,
    CreationWizardComponent,
    NonDeletedPipe,
    SearchComponent,
    FieldListDropdownComponent,
    FieldListComponent,
    SearchPipe
   ],
  exports: [
    ChipLiteModule,
    TwineCommonDirectivesModule,
    TwineDataSourcesModule,
    TwineCommonSimpleControlsModule,
    Attribute,
    AttributeListPanelComponent,
    BaseComboComponent,
    BreadcrumbComponent,
    AutoCompleteComponent,
    BsComboBoxComponent,
    BsHierarchicalComboBoxComponent,
    BsCheckBoxComboBoxComponent,
    BsDropdownComponent,
    BsSimpleModalComponent,
    BsConfirmModalComponent,
    CheckBoxComboBoxComponent,
    ComboBoxComponent,
    ComboTitleComponent,
    CustomCheckBoxComponent,
    DataEntryComponent,
    ErrorMessagesComponent,
    ExpandoRowComponent,
    FilterComboBoxComponent,
    FilterComponent,
    FilterConditionComponent,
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
    TextInputErrorComponent,
    PlusMinusTextInputComponent,
    RibbonBarComponent,
    ToolGroupComponent,
    RibbonItemComponent,
    RibbonButtonComponent,
    RibbonDropDownComponent,
    RibbonColorPickerComponent,
    MoreComponent,
    WaitingTextComponent,
    HeaderComponent,
    UserAvatarComponent,
    SpinnerComponent,
    BsComponentModalComponent,
    CreationWizardComponent,
    NonDeletedPipe,
    SearchComponent,
    FieldListDropdownComponent,
    FieldListComponent,
    SearchPipe
  ],
  // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
  entryComponents: [
      RibbonButtonComponent,
      RibbonDropDownComponent,
      RibbonColorPickerComponent
  ]
})
export class TwineCommonModule { }

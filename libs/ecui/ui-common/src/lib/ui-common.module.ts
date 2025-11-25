import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WjInputModule } from '@mescius/wijmo.angular2.input';
import { TrimbleButtonComponent } from './components/trimble-button/trimble-button.component';
import { TrimbleInputFieldComponent } from './components/trimble-input-field/trimble-input-field.component';
import { Route, RouterModule } from '@angular/router';
import { TrimbleInfoBoxComponent } from './components/trimble-info-box/trimble-info-box.component';
import { UiVersionBannerComponent } from './components/ui-version-banner/ui-version-banner.component';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TitleBarDropdownComponent } from './components/titlebar-dropdown/titlebar-dropdown.component';
import {
  AttributeListPanelComponent,
  Attribute,
} from './components/attribute-list-panel/attribute-list-panel.component';
import { AutoCompleteComponent } from './components/autoComplete/auto-complete.component';
import { BreadcrumbComponent } from './components/breadcrumb/breadcrumb.component';
import { BsComboBoxComponent } from './components/bs-combobox/bs-combobox.component';
import { BsHierarchicalComboBoxComponent } from './components/bs-combobox/bs-hierarchical-combobox/bs-hierarchical-combobox.component';
import { BsCheckBoxComboBoxComponent } from './components/bs-combobox/bs-checkbox-combobox/bs-checkbox-combobox.component';
import { BsDropdownComponent } from './components/bs-dropdown/bs-dropdown.component';
import { PrimaryButtonComponent } from './components/buttons/primary-button/primary-button.component';
import { SecondaryButtonComponent } from './components/buttons/secondary-button/secondary-button.component';
import { TertiaryButtonComponent } from './components/buttons/tertiary-button/tertiary-button.component';
import { IconButtonComponent } from './components/buttons/icon-button/icon-button.component';
import { CustomCheckBoxComponent } from './components/custom-checkbox/custom-checkbox.component';
import { CheckBoxComboBoxComponent } from './components/combobox/checkbox-combobox/checkbox-combobox.component';
import { ComboTitleComponent } from './components/combotitle/combo-title.component';
import { CreationWizardComponent } from './components/creation-wizard/creation-wizard.component';
import { ExpandoRowComponent } from './components/expando-row/expando-row.component';
import { FieldListDropdownComponent } from './components/field-list-dropdown/field-list-dropdown.component';
import { FieldListComponent } from './components/field-list/field-list.component';
import { InnerFilterComponent } from './components/filters/inner-filter.component/inner-filter.component';
import { FilterComboBoxComponent } from './components/filters/filter-combobox-component/filter-combobox-component';
import { FilterComponent } from './components/filters/filter-component/filter-component';
import { FilterConditionComponent } from './components/filters/filter-conditions/filter-condition-component';
import { FilterPanelComponent } from './components/filter-panel/filter-panel.component';
import { FilterRowComponent } from './components/filter-panel/filter-row.component';
import { GroupSortRowComponent } from './components/group-sort/group-sort-row/group-sort-row.component';
import { GroupSortPanelComponent } from './components/group-sort/group-sort-panel/group-sort-panel.component';
import { InputLabelComponent } from './components/input-label/input-label.component';
import { ImportPopupComponent } from './components/import-popup/import-popup.component';
import { ListManagerComponent } from './components/list-manager/list-manager.component';
import { BsComponentModalComponent } from './components/modals/bs-component-modal.component/bs-component-modal.component';
import { BsSimpleModalComponent } from './components/modals/bs-simple-modal.component/bs-simple-modal.component';
import { BsConfirmModalComponent } from './components/modals/bs-confirm-modal.component/bs-confirm-modal.component';
import { MoreMenuComponent } from './components/more-menu/more-menu.component';
import { PanelToolbarComponent } from './components/panel-toolbar/panel-toolbar.component';
import { PlusMinusTextInputComponent } from './components/plus-minus-textinput/plus-minus-textinput.component';
import { SearchbarComponent } from './components/searchbar/searchbar.component';
import { SearchComponent } from './components/search/search.component';
import { SectionHeaderComponent } from './components/section-header/section-header.component';
import { ButtonGroupComponent } from './components/button-group/button-group.component';
import { SidePanelComponent } from './components/side-panel/side-panel.component';
import { SnackbarComponent } from './components/snackbar/snackbar.component';
import { SortingColumnHeaderComponent } from './components/sorting-column-header/sorting-column-header.component';
import { SpinnerComponent } from './components/spinner/spinner.component';
import { TableComponent } from './components/table/table.component';
import { TabsComponent, TabComponent } from './components/tabs/tabs.component';
import { TextInputComponent } from './components/textinput/textinput.component';
import { TextInputErrorComponent } from './components/textinput/text-input-error/textinput-error.component';
import { DateTimeInputComponent } from './components/datetime-input/datetime-input.component';
import { UserAvatarComponent } from './components/user-avatar/user-avatar.component';
import { ViewPopupComponent } from './components/view-popup/view-popup.component';
import { ViewManagerComponent } from './components/view-manager/view-manager.component';
import { WaitingTextComponent } from './components/waiting-text/waiting-text.component';
import { ChipPanelComponent } from './components/chip-panel/chip-panel.component';
import { ChipWbsBoxComponent } from './components/chip-wbsbox/chip-wbsbox.component';
import { ChipComponent } from './components/chip/chip.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ComboBoxComponent } from './components/combobox/combobox.component';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { StatusBarComponent } from './components/statusbar/statusbar.component';
import { ChangeHistoryComponent } from './components/change-history/change-history.component';
import { ChangeHistoryRowComponent } from './components/change-history/change-history-row/change-history-row.component';
import { ChangeFilterComponent } from './components/change-history/change-filter/change-filter.component';
import { BannerComponent } from './components/banner/banner.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { ChooseBoxComponent } from './components/choosebox/choosebox.component';
import { SimpleComboBoxComponent } from './components/simple-controls/simple-combo-box/simple-combo-box.component';
import { SimpleTextInputWithAutoSuggestOptionsComponent } from './components/simple-controls/simple-text-input-with-auto-suggest-options/simple-text-input-with-auto-suggest-options.component';
import { SimpleTextInputComponent } from './components/simple-controls/simple-text-input/simple-text-input.component';
import { GetSuggestionsDataSourceComponent } from './components/get-suggestions-data-source/get-suggestions-data-source';
import { SelectedItemDataSourceComponent } from './components/selected-item-data-source/selected-item-data-source.component';
import { ChipLiteDeleteComponent } from './components/chips/chip-lite-delete.component/chip-lite-delete.component';
import { ChipLiteSelectComponent } from './components/chips/chip-lite-select.component/chip-lite-select.component';
import { ChipLiteComponent } from './components/chips/chip-lite.component/chip-lite.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    AngularSvgIconModule.forRoot(),
    UtilsCommonModule,
    DragDropModule,
    ScrollingModule,
    TranslocoModule,
    TranslocoLocaleModule,
    WjInputModule,
    TrimbleButtonComponent,
    TrimbleInputFieldComponent,
    TrimbleInfoBoxComponent,
    UiVersionBannerComponent,
    TitleBarDropdownComponent,
    AttributeListPanelComponent,
    Attribute,
    AutoCompleteComponent,
    BreadcrumbComponent,
    BsComboBoxComponent,
    ComboBoxComponent,
    ChooseBoxComponent,
    BsHierarchicalComboBoxComponent,
    BsCheckBoxComboBoxComponent,
    BsDropdownComponent,
    PrimaryButtonComponent,
    SecondaryButtonComponent,
    TertiaryButtonComponent,
    IconButtonComponent,
    CustomCheckBoxComponent,
    CheckBoxComboBoxComponent,
    ComboTitleComponent,
    CreationWizardComponent,
    ExpandoRowComponent,
    FieldListDropdownComponent,
    FieldListComponent,
    InnerFilterComponent,
    FilterComboBoxComponent,
    FilterComponent,
    FilterConditionComponent,
    InputLabelComponent,
    BsComponentModalComponent,
    BsSimpleModalComponent,
    BsConfirmModalComponent,
    MoreMenuComponent,
    PlusMinusTextInputComponent,
    SearchComponent,
    SearchbarComponent,
    SectionHeaderComponent,
    ButtonGroupComponent,
    SidePanelComponent,
    SnackbarComponent,
    SortingColumnHeaderComponent,
    SpinnerComponent,
    TableComponent,
    TabsComponent,
    TabComponent,
    TextInputComponent,
    TextInputErrorComponent,
    DateTimeInputComponent,
    UserAvatarComponent,
    WaitingTextComponent,
    ChipComponent,
    ChipPanelComponent,
    ChipWbsBoxComponent,
    FilterPanelComponent,
    FilterRowComponent,
    GroupSortRowComponent,
    GroupSortPanelComponent,
    PanelToolbarComponent,
    ViewPopupComponent,
    ViewManagerComponent,
    StatusBarComponent,
    ChangeHistoryComponent,
    ChangeHistoryRowComponent,
    ChangeFilterComponent,
    BannerComponent,
    EmptyStateComponent,
    ImportPopupComponent,
    ListManagerComponent,
    GetSuggestionsDataSourceComponent,
    SelectedItemDataSourceComponent,
    SimpleComboBoxComponent,
    SimpleTextInputComponent,
    SimpleTextInputWithAutoSuggestOptionsComponent,
    ChipLiteComponent,
    ChipLiteDeleteComponent,
    ChipLiteSelectComponent
  ],
  exports: [
    TrimbleButtonComponent,
    TrimbleInputFieldComponent,
    TrimbleInfoBoxComponent,
    UiVersionBannerComponent,
    TitleBarDropdownComponent,
    AttributeListPanelComponent,
    Attribute,
    AutoCompleteComponent,
    BreadcrumbComponent,
    ComboBoxComponent,
    ChooseBoxComponent,
    BsComboBoxComponent,
    BsHierarchicalComboBoxComponent,
    BsCheckBoxComboBoxComponent,
    BsDropdownComponent,
    PrimaryButtonComponent,
    SecondaryButtonComponent,
    TertiaryButtonComponent,
    IconButtonComponent,
    CustomCheckBoxComponent,
    CheckBoxComboBoxComponent,
    ComboTitleComponent,
    CreationWizardComponent,
    ExpandoRowComponent,
    FieldListDropdownComponent,
    FieldListComponent,
    InnerFilterComponent,
    FilterComboBoxComponent,
    FilterComponent,
    FilterConditionComponent,
    InputLabelComponent,
    BsComponentModalComponent,
    BsSimpleModalComponent,
    BsConfirmModalComponent,
    MoreMenuComponent,
    PlusMinusTextInputComponent,
    SearchComponent,
    SearchbarComponent,
    SectionHeaderComponent,
    ButtonGroupComponent,
    SidePanelComponent,
    SnackbarComponent,
    SortingColumnHeaderComponent,
    SpinnerComponent,
    TableComponent,
    TabsComponent,
    TabComponent,
    TextInputComponent,
    TextInputErrorComponent,
    DateTimeInputComponent,
    UserAvatarComponent,
    WaitingTextComponent,
    ChipPanelComponent,
    ChipWbsBoxComponent,
    FilterPanelComponent,
    FilterRowComponent,
    GroupSortRowComponent,
    GroupSortPanelComponent,
    PanelToolbarComponent,
    ViewPopupComponent,
    ViewManagerComponent,
    StatusBarComponent,
    ChangeHistoryComponent,
    ChangeHistoryRowComponent,
    ChangeFilterComponent,
    BannerComponent,
    EmptyStateComponent,
    ImportPopupComponent,
    ListManagerComponent,
    SimpleComboBoxComponent,
    SimpleTextInputComponent,
    SimpleTextInputWithAutoSuggestOptionsComponent,
    ChipLiteComponent,
    ChipLiteDeleteComponent,
    ChipLiteSelectComponent
  ],
})
export class UiCommonModule {}

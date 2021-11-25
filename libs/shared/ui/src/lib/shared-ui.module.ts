import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DxListModule, DxSelectBoxModule, DxPopupModule, DxSwitchModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { NavigationBreadcrumbsComponent } from './components/navigation/breadcrumbs/navigation-breadcrumbs.component';
import { SelectionGroupingComponent } from './components/selection/grouping/selection-grouping.component';
import { GroupItemSelectorComponent } from './components/selection/grouping/group-item-selector/group-item-selector.component';
import { SpinnerDirective } from './components/notifications/spinner.directive';
import { CountrySelectComponent } from './components/country-select/country-select.component';
import { AddressComponent } from './components/inputs/address/address.component';
import { TranslocoModule } from '@ngneat/transloco';
import { ClearButtonDirective } from './components/directives/clear-button.directive';
import { CustomDialogComponent } from './components/custom-dialog/custom-dialog.component';
import { DialogModule } from '@ngneat/dialog';
import { UniqueItemNameDirective } from './components/directives/unique-item-name.directive';
import { EmailInputComponent } from './components/email-input/email-input.component';
import { ChipComponent } from './components/inputs/chip/chip.component';
import { ToggleButtonComponent } from './components/toggle-button/toggle-button.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DxListModule,
    DxSelectBoxModule,
    TranslocoModule,
    NgSelectModule,
    NgOptionHighlightModule,
    DxPopupModule,
    DialogModule.forRoot(),
    DxSwitchModule
  ],
  exports: [
    NavigationBreadcrumbsComponent,
    SelectionGroupingComponent,
    SpinnerDirective,
    CountrySelectComponent,
    ClearButtonDirective,
    AddressComponent,
    CustomDialogComponent,
    UniqueItemNameDirective,
    EmailInputComponent,
    ChipComponent,
    ToggleButtonComponent
  ],
  declarations: [
    NavigationBreadcrumbsComponent,
    SelectionGroupingComponent,
    GroupItemSelectorComponent,
    SpinnerDirective,
    CountrySelectComponent,
    ClearButtonDirective,
    AddressComponent,
    CustomDialogComponent,
    UniqueItemNameDirective,
    EmailInputComponent,
    ChipComponent,
    ToggleButtonComponent
  ],
  entryComponents: [NavigationBreadcrumbsComponent, SelectionGroupingComponent],
})
export class SharedUiModule {}

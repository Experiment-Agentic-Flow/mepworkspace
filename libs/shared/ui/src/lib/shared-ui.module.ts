import { Address } from './components/inputs/address/address.model';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxListModule, DxSelectBoxModule } from 'devextreme-angular';

import { NavigationBreadcrumbsComponent } from './components/navigation/breadcrumbs/navigation-breadcrumbs.component';
import { SelectionGroupingComponent } from './components/selection/grouping/selection-grouping.component';
import { GroupItemSelectorComponent } from './components/selection/grouping/group-item-selector/group-item-selector.component';
import { SpinnerDirective } from './components/notifications/spinner.directive';
import { AddressComponent } from './components/inputs/address/address.component';

@NgModule({
  imports: [CommonModule, FormsModule, DxPopupModule, DxListModule, DxSelectBoxModule],
  exports: [NavigationBreadcrumbsComponent, SelectionGroupingComponent, SpinnerDirective, AddressComponent],
  declarations: [
    NavigationBreadcrumbsComponent,
    SelectionGroupingComponent,
    GroupItemSelectorComponent,
    SpinnerDirective,
    AddressComponent,
  ],
  entryComponents: [NavigationBreadcrumbsComponent, SelectionGroupingComponent, AddressComponent],
})
export class SharedUiModule {}

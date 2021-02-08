import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxListModule, DxSelectBoxModule } from 'devextreme-angular';

import { NavigationBreadcrumbsComponent } from './components/navigation/breadcrumbs/navigation-breadcrumbs.component';
import { SelectionGroupingComponent } from './components/selection/grouping/selection-grouping.component';
import { GroupItemSelectorComponent } from './components/selection/grouping/group-item-selector/group-item-selector.component';
import { SpinnerDirective } from './components/notifications/spinner.directive';
import { ClearButtonDirective } from './components/directives/clear-button.directive';

@NgModule({
  imports: [CommonModule, FormsModule, DxPopupModule, DxListModule, DxSelectBoxModule],
  exports: [NavigationBreadcrumbsComponent, SelectionGroupingComponent, SpinnerDirective, ClearButtonDirective],
  declarations: [NavigationBreadcrumbsComponent, SelectionGroupingComponent, GroupItemSelectorComponent, SpinnerDirective, ClearButtonDirective],
  entryComponents: [NavigationBreadcrumbsComponent, SelectionGroupingComponent]
})
export class SharedUiModule {}

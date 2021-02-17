import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxListModule, DxSelectBoxModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';

import { NavigationBreadcrumbsComponent } from './components/navigation/breadcrumbs/navigation-breadcrumbs.component';
import { SelectionGroupingComponent } from './components/selection/grouping/selection-grouping.component';
import { GroupItemSelectorComponent } from './components/selection/grouping/group-item-selector/group-item-selector.component';
import { SpinnerDirective } from './components/notifications/spinner.directive';
import { CountrySelectComponent } from './components/country-select/country-select.component';
import { TranslocoModule } from '@ngneat/transloco';
import { ClearButtonDirective } from './components/directives/clear-button.directive';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    DxPopupModule,
    DxListModule,
    DxSelectBoxModule,
    TranslocoModule,
    NgSelectModule,
    NgOptionHighlightModule,
  ],
  exports: [
    NavigationBreadcrumbsComponent,
    SelectionGroupingComponent,
    SpinnerDirective,
    CountrySelectComponent,
    ClearButtonDirective,
  ],
  declarations: [
    NavigationBreadcrumbsComponent,
    SelectionGroupingComponent,
    GroupItemSelectorComponent,
    SpinnerDirective,
    CountrySelectComponent,
    ClearButtonDirective,
  ],
  entryComponents: [NavigationBreadcrumbsComponent, SelectionGroupingComponent],
})
export class SharedUiModule {}

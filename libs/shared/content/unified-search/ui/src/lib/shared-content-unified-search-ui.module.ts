import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxDataGridModule, DxScrollViewModule, DxTooltipModule, DxTreeListModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SearchBarComponent } from './default-components/search-bar/search-bar.component';
import { SearchFilterComponent } from './default-components/search-filter/search-filter.component';
import { SearchBreadcrumbComponent } from './default-components/search-breadcrumb/search-breadcrumb.component';
import { ResultsGridComponent } from './default-components/search-results/results-grid.component';
import { CategorySelectorComponent } from './custom-components/category-selector/category-selector.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { BeginYourSearchComponent } from './default-components/begin-your-search/begin-your-search.component';
import { NothingToSearchForComponent } from './default-components/nothing-to-search-for/nothing-to-search-for.component';
import { SelectedItemHasNoResultsComponent } from './default-components/selected-item-has-no-results/selected-item-has-no-results.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ResultFilterComponent } from './default-components/result-filter/result-filter.component';
import { ResultFilterItemComponent } from './default-components/result-filter/result-filter-item/result-filter-item.component';
import { AppliedResultFilterComponent } from './default-components/applied-result-filter/applied-result-filter.component';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { SearchFilterTreeComponent } from './default-components/search-filter-tree/search-filter-tree.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxScrollViewModule,
    DxTooltipModule,
    DxTreeListModule,
    TranslocoModule,
    TranslocoLocaleModule,
    FormsModule,
    SharedLegacyUiModule,
    NgSelectModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepChipsModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  exports: [
    SearchBarComponent,
    SearchFilterComponent,
    ResultsGridComponent,
    CategorySelectorComponent,
    SearchBreadcrumbComponent,
    BeginYourSearchComponent,
    NothingToSearchForComponent,
    SelectedItemHasNoResultsComponent,
    ResultFilterComponent,
    ResultFilterItemComponent,
    AppliedResultFilterComponent,
    SearchFilterTreeComponent,
  ],
  declarations: [
    SearchBarComponent,
    SearchFilterComponent,
    ResultsGridComponent,
    CategorySelectorComponent,
    SearchBreadcrumbComponent,
    BeginYourSearchComponent,
    NothingToSearchForComponent,
    SelectedItemHasNoResultsComponent,
    ResultFilterComponent,
    ResultFilterItemComponent,
    AppliedResultFilterComponent,
    SearchFilterTreeComponent,
  ],
})
export class SharedContentUnifiedSearchUiModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxDataGridModule, DxListModule, DxPopupModule, DxScrollViewModule, DxTooltipModule, DxTreeListModule } from 'devextreme-angular';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SearchBarComponent } from './default-components/search-bar/search-bar.component';
import { SearchBreadcrumbComponent } from './default-components/search-breadcrumb/search-breadcrumb.component';
import { ResultsGridComponent } from './default-components/search-results/results-grid.component';
import { CategorySelectorComponent } from './custom-components/category-selector/category-selector.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SearchInfographicComponent } from './default-components/search-infographic/search-infographic.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ResultFilterComponent } from './default-components/result-filter/result-filter.component';
import { ResultFilterItemComponent } from './default-components/result-filter/result-filter-item/result-filter-item.component';
import { AppliedResultFilterComponent } from './default-components/applied-result-filter/applied-result-filter.component';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { SearchFilterTreeComponent } from './default-components/search-filter-tree/search-filter-tree.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DataLoadErrorComponent } from '@hcworkspace/shared/user-interface/error-templates';
import { ResultsGridColumnFilterComponent } from './default-components/result-grid-column-filter/result-grid-column-filter.component';
import { SearchResultsTotalCountComponent } from './default-components/search-results-total-count/search-results-total-count.component';
import { SearchResultsMasterDetailFactoryComponent } from './default-components/search-results-master-detail-factory/search-results-master-detail-factory.component';
import { SearchResultsAssemblyDetailGridComponent } from './default-components/search-results-assembly-detail-grid/search-results-assembly-detail-grid.component';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxScrollViewModule,
    DxTooltipModule,
    DxTreeListModule,
    DxPopupModule,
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
    DataLoadErrorComponent,
    DxListModule
  ],
  exports: [
    SearchBarComponent,
    ResultsGridComponent,
    CategorySelectorComponent,
    SearchBreadcrumbComponent,
    SearchInfographicComponent,
    ResultFilterComponent,
    ResultFilterItemComponent,
    AppliedResultFilterComponent,
    SearchFilterTreeComponent,
    ResultsGridColumnFilterComponent,
    SearchResultsTotalCountComponent
  ],
  declarations: [
    SearchBarComponent,
    ResultsGridComponent,
    CategorySelectorComponent,
    SearchBreadcrumbComponent,
    SearchInfographicComponent,
    ResultFilterComponent,
    ResultFilterItemComponent,
    AppliedResultFilterComponent,
    SearchFilterTreeComponent,
    ResultsGridColumnFilterComponent,
    SearchResultsTotalCountComponent,
    SearchResultsMasterDetailFactoryComponent,
    SearchResultsAssemblyDetailGridComponent
  ],
})
export class SharedContentUnifiedSearchUiModule {}

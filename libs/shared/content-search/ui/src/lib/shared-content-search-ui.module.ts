import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxDataGridModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SearchBarComponent } from './default-components/search-bar/search-bar.component';
import { SearchFilterComponent } from './default-components/search-filter/search-filter.component';
import { SearchBreadcrumbComponent } from './default-components/search-breadcrumb/search-breadcrumb.component';
import { ResultsGridComponent } from './default-components/search-results/results-grid.component';
import { CategorySelectorComponent } from './custom-components/category-selector/category-selector.component';
import { SharedUiModule } from '@hcworkspace/shared/ui';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    FormsModule,
    SharedUiModule
  ],
  exports: [SearchBarComponent, SearchFilterComponent, SearchBreadcrumbComponent, ResultsGridComponent, CategorySelectorComponent],
  declarations: [SearchBarComponent, SearchFilterComponent, SearchBreadcrumbComponent, ResultsGridComponent, CategorySelectorComponent],
  entryComponents: [SearchBarComponent, SearchFilterComponent, SearchBreadcrumbComponent, ResultsGridComponent, CategorySelectorComponent]
})
export class SharedContentSearchUiModule { }

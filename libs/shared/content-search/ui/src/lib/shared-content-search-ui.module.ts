import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxDataGridModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SearchBarComponent } from './default-components/search-bar/search-bar.component';
import { SearchFilterComponent } from './default-components/search-filter/search-filter.component';
import { ResultsGridComponent } from './default-components/search-results/results-grid.component';
import { CategorySelectorComponent } from './custom-components/category-selector/category-selector.component';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    FormsModule
  ],
  exports: [SearchBarComponent, SearchFilterComponent, ResultsGridComponent, CategorySelectorComponent],
  declarations: [SearchBarComponent, SearchFilterComponent, ResultsGridComponent, CategorySelectorComponent],
  entryComponents: [SearchBarComponent, SearchFilterComponent, ResultsGridComponent, CategorySelectorComponent]
})
export class SharedContentSearchUiModule { }

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule } from 'devextreme-angular';
import { SearchBarComponent } from './default-components/search-bar/search-bar.component';
import { SearchFilterComponent } from './default-components/search-filter/search-filter.component';
import { ResultsGridComponent } from './default-components/search-results/results-grid.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    FormsModule
  ],
  exports: [SearchBarComponent, SearchFilterComponent, ResultsGridComponent],
  declarations: [SearchBarComponent, SearchFilterComponent, ResultsGridComponent],
  entryComponents: [SearchBarComponent, SearchFilterComponent, ResultsGridComponent]
})
export class SharedContentSearchUiModule { }

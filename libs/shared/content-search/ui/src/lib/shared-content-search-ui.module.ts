import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule } from 'devextreme-angular';
import { SearchBarComponent } from './default-components/search-bar/search-bar.component';
import { ResultsGridComponent } from './default-components/search-results/results-grid.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxTextBoxModule, DxFormModule, DxValidatorModule } from 'devextreme-angular';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DxButtonModule,   DxTextBoxModule, DxFormModule, DxValidatorModule,  
    FormsModule
  ],
  exports: [SearchBarComponent, ResultsGridComponent],
  declarations: [SearchBarComponent, ResultsGridComponent],
  entryComponents: [SearchBarComponent, ResultsGridComponent]
})
export class SharedContentSearchUiModule { }

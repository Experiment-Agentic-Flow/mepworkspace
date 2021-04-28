import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CategoryCellTemplateComponent } from './components/templates/category-cell-template.component';
import { DxDataGridModule } from 'devextreme-angular';
import { StatusCellTemplateComponent } from './components/templates/status-cell-template.component';

@NgModule({
  imports: [CommonModule, DxDataGridModule, TranslocoModule, TranslocoLocaleModule.init()],
  declarations: [CategoryCellTemplateComponent, StatusCellTemplateComponent],
  exports: [CategoryCellTemplateComponent],
})
export class HcuiDirectCostsUiModule {}

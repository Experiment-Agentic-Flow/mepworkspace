import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DiscountMultiplierCellTemplateComponent } from './components/templates/discount-multiplier-cell-template.component';
import { DxDataGridModule } from 'devextreme-angular';

@NgModule({
  imports: [CommonModule,
    DxDataGridModule,
    TranslocoModule,
    TranslocoLocaleModule.init()],
    declarations: [
      DiscountMultiplierCellTemplateComponent,
    ],
    exports: [
      DiscountMultiplierCellTemplateComponent,
    ],
})
export class HcuiProcurementListsUiModule {}

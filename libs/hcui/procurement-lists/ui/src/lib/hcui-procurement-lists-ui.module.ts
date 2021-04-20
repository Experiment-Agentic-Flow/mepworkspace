import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DiscountMultiplierCellTemplateComponent } from './components/templates/discount-multiplier-cell-template.component';
import { DxDataGridModule } from 'devextreme-angular';
import { PriceLaborUnitCellTemplateComponent } from './components/templates/price-labor-unit-cell-template.component';

@NgModule({
  imports: [CommonModule, DxDataGridModule, TranslocoModule, TranslocoLocaleModule.init()],
  declarations: [DiscountMultiplierCellTemplateComponent, PriceLaborUnitCellTemplateComponent],
  exports: [DiscountMultiplierCellTemplateComponent, PriceLaborUnitCellTemplateComponent],
})
export class HcuiProcurementListsUiModule {}

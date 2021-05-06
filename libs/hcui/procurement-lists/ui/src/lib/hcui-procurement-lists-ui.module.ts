import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DiscountMultiplierCellTemplateComponent } from './components/templates/discount-multiplier-cell-template.component';
import {
  DxDataGridModule,
  DxTemplateModule,
  DxPopupModule,
  DxCheckBoxModule,
  DxSelectBoxModule,
} from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PriceLaborUnitCellTemplateComponent } from './components/templates/price-labor-unit-cell-template.component';
import { AddPurchaseOrdersItemsComponent } from './components/add-purchase-orders-items/add-purchase-orders-items.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgOptionHighlightModule,
    DxDataGridModule,
    DxTemplateModule,
    DxPopupModule,
    DxCheckBoxModule,
    DxSelectBoxModule,
    NgSelectModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
  ],
  declarations: [
    DiscountMultiplierCellTemplateComponent,
    PriceLaborUnitCellTemplateComponent,
    AddPurchaseOrdersItemsComponent,
  ],
  exports: [
    DiscountMultiplierCellTemplateComponent,
    PriceLaborUnitCellTemplateComponent,
    AddPurchaseOrdersItemsComponent,
  ],
})
export class HcuiProcurementListsUiModule {}

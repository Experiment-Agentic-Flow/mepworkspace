import { Component } from "@angular/core";

@Component({
  template: `
    <div *dxTemplate="let cell of 'discountMultiplierTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField">
      <span *ngIf="cell.data.price > 0"> 
        {{ cell.data.discountMultiplier | translocoDecimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 } }}
      </span>
    </div>
  `
})
export class DiscountMultiplierCellTemplateComponent {
}
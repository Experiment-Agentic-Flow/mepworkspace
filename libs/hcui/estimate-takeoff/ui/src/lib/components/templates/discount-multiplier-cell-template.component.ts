import { Component } from "@angular/core";

@Component({
    template: `
    <div *dxTemplate="let cell of 'discountMultiplierTemplate'">
      <span *ngIf="cell.data.unitPrice > 0"> 
        {{ cell.data.discountMultiplier | translocoDecimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 } }}
      </span>
    </div>
    `,
  })
export class DiscountMultiplierCellTemplateComponent {
}
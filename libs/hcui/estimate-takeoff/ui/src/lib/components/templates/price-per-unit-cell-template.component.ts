import { Component } from '@angular/core';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  template: `
    <div *dxTemplate="let cell of 'pricePerUnitTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField">
      {{ formatPricePerUnit(cell.data.pricePerUnit) }}
    </div>
  `
})
export class PricePerUnitCellTemplateComponent {
  constructor(private translocoLocaleService: TranslocoLocaleService) { }

  public formatPricePerUnit = value => {
    const converted = Number(value);
    return Number.isNaN(converted) ? value : this.translocoLocaleService.localizeNumber(converted, 'decimal');
  };
}

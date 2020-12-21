import { Component } from '@angular/core';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  template: `
    <div *dxTemplate="let cell of 'pricePerUnitTemplate'">
      {{ formatPricePerUnit(cell.data.pricePerUnit) }}
    </div>
  `
})
export class PricePerUnitTemplateComponent {
  constructor(private translocoLocaleService: TranslocoLocaleService) {}

  public formatPricePerUnit = value => {
    const converted = Number(value);
    return Number.isNaN(converted) ? value : this.translocoLocaleService.localizeNumber(converted, 'decimal');
  };
}

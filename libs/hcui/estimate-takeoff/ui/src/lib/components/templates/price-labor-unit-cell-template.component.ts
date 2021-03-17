import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'priceLaborUnitTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ formatPriceLaborUnit(cell.data.priceLaborUnitDisplayValue) }}
    </div>
  `,
})
export class PriceLaborUnitCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoLocaleService: TranslocoLocaleService) {
    super();
  }

  public formatPriceLaborUnit = (value) => {
    const converted = Number(value);
    return Number.isNaN(converted) || converted === 0  ? value : this.translocoLocaleService.localizeNumber(converted, 'decimal');
  };
}

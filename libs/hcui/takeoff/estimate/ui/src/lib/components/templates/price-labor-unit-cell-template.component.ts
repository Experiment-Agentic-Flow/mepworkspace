import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'priceLaborUnitTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <span *ngIf="cell.data.priceLaborUnit">
        {{ formatPriceLaborUnit(cell.data.priceLaborUnit) }}
      </span>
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
    return Number.isNaN(converted) || converted === 0
      ? 1
      : this.translocoLocaleService.localizeNumber(converted, 'decimal');
  };
}

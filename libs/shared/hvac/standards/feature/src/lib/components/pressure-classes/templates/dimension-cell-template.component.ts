import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-dimension-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'dimensionTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <!-- {{ formatDimension(cell.data[cell.column.dataField]) }} -->
    {{ cell.data[cell.column.dataField] }}
    </div>
  `,
})
export class DimensionCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoLocaleService: TranslocoLocaleService) {
    super();
  }

  public formatDimension = (value) => {
    const converted = Number(value);
    return Number.isNaN(converted) ? value : this.translocoLocaleService.localizeNumber(converted, 'decimal',
      this.translocoLocaleService.getLocale(), { maximumFractionDigits: 4 });
  };
}

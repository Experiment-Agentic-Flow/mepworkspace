import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-gauge-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'gaugeTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <!-- {{ formatGauge(cell.data[cell.column.dataField]) }} -->
    {{ cell.data[cell.column.dataField] }}
    </div>
  `,
})
export class GaugeCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoLocaleService: TranslocoLocaleService) {
    super();
  }

  public formatGauge = (value) => {
    const converted = Number(value);
    return Number.isNaN(converted) ? value : this.translocoLocaleService.localizeNumber(converted, 'decimal',
      this.translocoLocaleService.getLocale(), { maximumFractionDigits: 4 });
  };
}

import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-edit-gauge-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'gaugeEditTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <!-- {{ logData(cell) }} -->
      <!-- {{ logData(cell.data) }} -->
      <!-- {{ logData(cell.data) }} -->
      <dxo-lookup [dataSource]="cell.data[cell.column.dataField]" valueExpr="gaugeNumber">
      </dxo-lookup>
    </div>
  `,
})
export class GaugeEditCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoLocaleService: TranslocoLocaleService) {
    super();
  }

  private logData(data) {
    console.log('logData', data);
  }

  public formatGauge = (value) => {
    const converted = Number(value);
    return Number.isNaN(converted) ? value : this.translocoLocaleService.localizeNumber(converted, 'decimal',
      this.translocoLocaleService.getLocale(), { maximumFractionDigits: 4 });
  };
}

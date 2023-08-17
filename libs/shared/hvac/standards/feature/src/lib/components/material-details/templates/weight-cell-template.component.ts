import { Component, Input } from '@angular/core';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-weight-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'weightTemplate'" 
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    {{ formatWeight(cell.data[cell.column.dataField]) }}
    </div>
  `,
})
export class WeightCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  private readonly transformKgToLbFactor = 0.204816;

  isMetric = false;

  constructor(private translocoLocaleService: TranslocoLocaleService, private sharedUserSettingsFacade: SharedUserSettingsFacade) {
    super();

    this.sharedUserSettingsFacade.userSettings$.subscribe((settings) => {
      this.isMetric = settings['measurementUnit'] === 'MetricScale'
    })
  }

  public formatWeight = (value) => {
    const converted = this.isMetric ? value * this.transformKgToLbFactor : value;
    return Number.isNaN(converted) ? value : this.translocoLocaleService.localizeNumber(converted, 'decimal',
      this.translocoLocaleService.getLocale(), { maximumFractionDigits: 5 });
  };
}

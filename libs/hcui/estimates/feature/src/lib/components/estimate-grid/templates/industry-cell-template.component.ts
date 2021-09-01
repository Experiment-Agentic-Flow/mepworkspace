import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component, Input } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'industryTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div>
        {{ getTranslatedValue(cell.data.industry) }}
      </div>
    </div>
  `,
})
export class IndustryCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getTranslatedValue(industry: DiscriminatorIndustry) {
    return industry ? this.translocoService.translate(`estimates.grid.${industry.toLowerCase()}`) : null;
  }
}

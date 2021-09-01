import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component, Input } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { estimateStatus } from '@hcworkspace/hcui/estimates/data-access';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div>
        {{ getTranslatedValue(cell.data.status) }}
      </div>
    </div>
  `,
})
export class StatusCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getTranslatedValue(status: estimateStatus) {
    return status ? this.translocoService.translate(`status.${status.toLowerCase()}`) : null;
  }
}

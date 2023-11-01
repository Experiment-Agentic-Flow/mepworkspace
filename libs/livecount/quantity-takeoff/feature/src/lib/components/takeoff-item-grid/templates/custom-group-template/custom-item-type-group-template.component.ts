import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-item-type-cell-grouping-template',
  template: `
    <div
      *dxTemplate="let cell of 'customItemTypeGroupCellTemplate'"
      [attr.data-test-group-header]="cell.column.dataField"
      [attr.data-test-group-value]="cell.key"
      style="margin-left:8px"
    >
      {{ getItemTypeName(cell) }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class customItemTypeGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getItemTypeName = (rowData) => {
    const cellLookupData = super.loadCellLookupData(rowData);
    let itemType =  cellLookupData[rowData.value]?.id;
    return this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${itemType}`);
  };
}

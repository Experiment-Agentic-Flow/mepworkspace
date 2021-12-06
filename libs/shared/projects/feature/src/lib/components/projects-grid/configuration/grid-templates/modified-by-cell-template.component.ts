import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'modifiedByTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      {{ cell.data.modifiedBy.firstName + ' ' + cell.data.modifiedBy.lastName }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModifiedByCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}

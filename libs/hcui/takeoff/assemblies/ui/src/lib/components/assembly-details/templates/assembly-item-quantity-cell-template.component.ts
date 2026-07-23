import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-assembly-quantity-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'itemQuantityCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [ngClass]="{
        'cell-value-manually-changed': cell.data.quantityManuallyChanged,
      }"
      [title]="cell.text"
    >
      {{ cell.text }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AssemblyItemQuantityCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}

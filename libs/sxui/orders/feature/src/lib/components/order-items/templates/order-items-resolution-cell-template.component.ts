import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-sxui-order-resolution-cell-template',
  templateUrl: 'order-items-resolution-cell-template.component.html',
  styleUrls: ['./order-items-resolution-cell-template.component.scss'],
  
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemsResolutionCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  isResolutionOptionsVisible(cell) {
    return (
      !!cell.data &&
      cell.data.supplierQuantity > 0 &&
      (cell.data.supplierPrice !== cell.data.totalPrice || cell.data.supplierQuantity !== cell.data.quantity)
    );
  }
}

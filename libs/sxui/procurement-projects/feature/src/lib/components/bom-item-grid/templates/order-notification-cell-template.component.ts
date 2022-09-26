import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-order-notification-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'orderNotificationCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="order-notification" *ngIf="cell.value?.length > 0">
        <a class="order-number-notification" href="javascript:;"> {{ cell.value.length }} </a>
        <img class="order-icon-notification" src="assets/images/order-notification.svg" />
      </div>
    </div>
  `,
  styleUrls: ['./order-notification-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderNotificationCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}

import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { MEPExtensionMethods } from '../extensions/extension-methods';
import { MEPCellNotificationOptions } from '../options/mep-cell-notification-options';
import { SharedUserInterfaceMepGridNotificationsModule } from '../../../shared-user-interface-mep-grid-notifications.module';
import { CommonModule } from '@angular/common';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-grid-cell',
  template: `
    <div
      [attr.data-test-row]="rowIndex"
      [attr.data-test-field]="column.dataField"
      mepCellNotification
      [notificationOption]="cellNotificationOption"
      [ngClass]="{
        'cell-value-manually-changed': isCellManuallyChanged,
      }"
    >
      @if (cellType === 'number') {
        {{
          cellText
            | translocoDecimal: { minimumFractionDigits: minFractionDigits, maximumFractionDigits: maxFractionDigits }
        }}
      } @else {
        {{ cellText }}
      }
    </div>
  `,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslocoLocaleModule, SharedUserInterfaceMepGridNotificationsModule],
})
export class MepGridCellComponent {
  @Input() rowIndex: number;
  @Input() cellText: string;
  @Input() rowData: any;
  @Input() column: any;
  @Input() cellType: 'text' | 'number' = 'text';
  @Input() minFractionDigits: number = 1;
  @Input() maxFractionDigits: number = 1;
  @Input() extensions: MEPExtensionMethods;
  isCellManuallyChanged = false;
  cellNotificationOption: MEPCellNotificationOptions | null = null;

  ngOnInit() {
    this.computeIsCellManuallyChanged();
    this.computeShowCellNotification();
  }

  private computeIsCellManuallyChanged() {
    this.isCellManuallyChanged = !!this.rowData[this.column.dataField + 'ManuallyChanged'];
  }

  private computeShowCellNotification() {
    this.cellNotificationOption = this.extensions?.showCellNotification?.({ data: this.rowData, column: this.column })
  }
}

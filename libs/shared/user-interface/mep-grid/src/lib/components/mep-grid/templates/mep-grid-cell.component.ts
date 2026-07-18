import { Component, ChangeDetectionStrategy, computed, effect, input } from '@angular/core';
import { MEPExtensionMethods } from '../extensions/extension-methods';
import { SharedUserInterfaceMepGridNotificationsModule } from '../../../shared-user-interface-mep-grid-notifications.module';
import { CommonModule } from '@angular/common';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-grid-cell',
  template: `
    @let formattedValue =
      cellType() === 'number'
        ? (cellText()
          | translocoDecimal
            : { minimumFractionDigits: minFractionDigits(), maximumFractionDigits: maxFractionDigits() })
        : cellText();
    <div
      [attr.data-test-row]="rowIndex()"
      [attr.data-test-field]="column().dataField"
      [class.text-truncate]="cellType() === 'text'"
      mepCellNotification
      [notificationOption]="cellNotificationOption()"
      [ngClass]="{
        'cell-value-manually-changed': isCellManuallyChanged(),
      }"
      [attr.title]="showTooltip() ? formattedValue : null"
    >
      {{ formattedValue }}
    </div>
  `,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TranslocoLocaleModule, SharedUserInterfaceMepGridNotificationsModule],
})
export class MepGridCellComponent {
  showTooltip = input<boolean>(true);
  rowIndex = input<number>();
  cellText = input<string>();
  rowData = input<any>();
  column = input<any>();
  cellType = input<'text' | 'number'>('text');
  minFractionDigits = input<number>(1);
  maxFractionDigits = input<number>(1);
  extensions = input<MEPExtensionMethods>();

  isCellManuallyChanged = computed(() => {
    const data = this.rowData();
    const col = this.column();
    return data && col ? !!data[col.dataField + 'ManuallyChanged'] : false;
  });

  cellNotificationOption = computed(() => {
    const extensions = this.extensions();
    const data = this.rowData();
    const col = this.column();
    return extensions?.showCellNotification?.({ data, column: col }) ?? null;
  });
}

import { Component } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-price-file-processing-actions-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'actionsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="icon-wrapper" *transloco="let t; read: 'priceFileProcessing.priceFileProcessingListGrid'">
        @if (cell.data.totalErrors > 0) {
          <a
            id="notification{{ cell.rowIndex }}"
            [attr.data-test-field]="'priceFileNotificationIcon'"
            class="notification-icon"
            (click)="onNotificationClick(cell.rowIndex, true)"
            ><img src="/assets/images/notification-warning.svg"
          /></a>
        }
        @if (cell.value) {
          <a
            id="warning{{ cell.rowIndex }}"
            [attr.data-test-field]="'priceFileWarningIcon'"
            class="warning-icon"
            (click)="onNotificationClick(cell.rowIndex, false)"
            ><img src="/assets/images/warning.svg"
          /></a>
        }
        <dx-popover
          [wrapperAttr]="{ class: 'notification-wrapper' }"
          target="{{ popoverTarget }}"
          [(visible)]="popoverVisible"
          position="{{ popoverPosition }}"
        >
          <div *dxTemplate="let data of 'content'">
            <p id="notificationContentTitle">{{ notificationContentText }}</p>
            <div>
              <dx-button
                id="notificationDownloadBtn"
                class="download-btn"
                stylingMode="contained"
                type="default"
                text="{{ t('download') }}"
                (onClick)="onNotificationDownloadClick()"
                height="24px"
              >
              </dx-button>
            </div>
          </div>
        </dx-popover>
      </div>
    </div>
  `,
  standalone: false,
})
export class PriceFileProcessingActionsCellTemplateComponent {
  popoverVisible: boolean = false;
  popoverTarget: string;
  popoverPosition: string;
  notificationContentText: string;
  translationBaseSelector: string = `priceFileProcessing.priceFileProcessingListGrid`;

  constructor(
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  ngOnInit() {}

  onNotificationClick(rowIndex: number, isNotification) {
    this.popoverTarget = isNotification ? `#notification${rowIndex}` : `#warning${rowIndex}`;
    this.popoverPosition = isNotification ? 'top' : 'left';
    this.notificationContentText = isNotification
      ? this.getTranslatedValue(this.translationBaseSelector + '.itemsNotProcessed')
      : this.getTranslatedValue(this.translationBaseSelector + '.suspiciousPriceChange');
    this.popoverVisible = !this.popoverVisible;
  }

  getTranslatedValue(key: string) {
    return this.translocoService?.translate(key);
  }

  onNotificationDownloadClick() {
    const message: string = this.getTranslatedValue(this.translationBaseSelector + '.fileDownloadedSuccessfully');
    this.toastService.success(message, 'priceFileProcessingFileDownloadToastSuccess');
  }
}

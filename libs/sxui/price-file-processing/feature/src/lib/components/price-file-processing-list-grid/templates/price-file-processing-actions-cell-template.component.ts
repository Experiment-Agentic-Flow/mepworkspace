import { Component } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-price-file-processing-actions-cell-template',
  template: `
  <div
    *dxTemplate="let cell of 'actionsTemplate'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.dataField"
  >
    <div class="icon-wrapper" *transloco="let t; read: 'priceFileProcessing.priceFileProcessingListGrid'">
      <a id="notification{{ cell.rowIndex }}" [attr.data-test-field]="'priceFileNotificationIcon'" (click)="onNotificationTooltipClick(cell.rowIndex, true)"><img src="/assets/images/notification-warning.svg" /></a>
      <a id="warning{{ cell.rowIndex }}" [attr.data-test-field]="'priceFileWarningIcon'" class="warning-icon" *ngIf="cell.rowIndex===1" (click)="onNotificationTooltipClick(cell.rowIndex, false)"><img src="/assets/images/warning.svg" /></a>
       <dx-tooltip [wrapperAttr]="{ class: 'notification-tooltip'}" target="{{ tooltipTarget }}" [(visible)]="tooltipVisisble" position="{{tooltipPosition}}">
          <div *dxTemplate="let data of 'content'">
            <p id="notificationTooltipContentTitle">{{tooltipContentText}}</p>
            <div>
              <dx-button
                id="notificationDownloadBtn"
                class="download-btn"
                stylingMode="contained"
                type="default"
                text="{{t('download')}}"
                height="24px"
              >
              </dx-button>
            </div>
          </div>
        </dx-tooltip>
    </div>
  </div>
`,
})
export class PriceFileProcessingActionsCellTemplateComponent {
  tooltipVisisble: boolean = false;
  tooltipTarget: string;
  tooltipPosition: string;
  tooltipContentText: string;
  translationBaseSelector: string = `priceFileProcessing.priceFileProcessingListGrid`;

  constructor(private translocoService: TranslocoService) { }

  ngOnInit() {
  }

  onNotificationTooltipClick(rowIndex: number, isNotification) {
    this.tooltipTarget = isNotification ? `#notification${rowIndex}` : `#warning${rowIndex}`;
    this.tooltipPosition = isNotification ? "top" : "left";
    this.tooltipContentText = isNotification ? this.getTranslatedValue(this.translationBaseSelector + '.itemsNotProcessed') : this.getTranslatedValue(this.translationBaseSelector + '.suspiciousPriceChange');
    this.tooltipVisisble = !this.tooltipVisisble;
  }

  getTranslatedValue(key: string) {
    return this.translocoService?.translate(key)
  }
}

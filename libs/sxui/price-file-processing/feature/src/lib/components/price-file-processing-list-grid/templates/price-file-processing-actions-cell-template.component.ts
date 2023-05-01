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
      <a id="notification{{ cell.rowIndex }}" (click)="showPopOver(cell.rowIndex, true)"><img src="/assets/images/notification-warning.svg" /></a>
      <a id="warning{{ cell.rowIndex }}" *ngIf="cell.rowIndex===1" (click)="showPopOver(cell.rowIndex, false)"  style="margin-left:16px"><img src="/assets/images/warning.svg" /></a>
       <dx-tooltip target="{{ popUpTarget }}" [(visible)]="popupVisible" position="{{popOverPosition}}">
          <div *dxTemplate="let data of 'content'">
            <p>{{popOverConentText}}</p>
            <div>
              <dx-button
                id="downloadBtn"
                class="download-btn"
                stylingMode="contained"
                type="default"
                text="Download"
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
  popupVisible: boolean = false;
  popUpTarget: string;
  popOverPosition: string;
  popOverConentText: string;
  baseTranslate: string = `priceFileProcessing.priceFileProcessingListGrid`;

  constructor(private translocoService: TranslocoService) { }

  ngOnInit() {
  }

  showPopOver(rowIndex: number, isNotification) {
    this.popUpTarget = isNotification ? `#notification${rowIndex}`:`#warning${rowIndex}`;
    this.popOverPosition = isNotification ? "top" : "left";
    this.popOverConentText = isNotification ? this.translateText("itemsNotProcessed") : this.translateText("suspiciousPriceChange");
    this.popupVisible = !this.popupVisible;    
  }

  translateText(value: string) {
    return this.translocoService?.translate(`${this.baseTranslate}.${value}`)
  }
}

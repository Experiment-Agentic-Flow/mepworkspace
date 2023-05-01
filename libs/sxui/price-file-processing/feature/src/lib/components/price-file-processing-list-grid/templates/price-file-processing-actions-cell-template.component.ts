import { Component } from '@angular/core';

@Component({
  selector: 'mep-price-file-processing-actions-cell-template',
  template: `
  <div
    *dxTemplate="let cell of 'actionsTemplate'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.dataField"
  >
    <div class="icon-wrapper" *transloco="let t; read: 'priceFileProcessing.priceFileProcessingListGrid'">
      <a id="notification{{ cell.rowIndex }}"><img src="/assets/images/notification-warning.svg" /></a>
      <dx-tooltip target="#notification{{ cell.rowIndex }}" showEvent="dxclick"  position="top">
          <div *dxTemplate="let data of 'content'">
            <p>{{ t('itemsNotProcessed') }}</p>
            <div>
    <dx-button
      id="downloadBtn"
      class="download-btn"
      stylingMode="outlined"
      type="default"
      text="{{ t('upload') }}"
      icon="/assets/images/upload.svg"
      height="32px"
    >
    </dx-button>
            </div>
          </div>
        </dx-tooltip>
      <a id="warning{{ cell.rowIndex }}" *ngIf="cell.rowIndex===1" style="margin-left:16px"><img src="/assets/images/warning.svg" /></a>
    </div>
  </div>
`,
})
export class PriceFileProcessingActionsCellTemplateComponent {

  constructor() {}

  ngOnInit() {
  }
}

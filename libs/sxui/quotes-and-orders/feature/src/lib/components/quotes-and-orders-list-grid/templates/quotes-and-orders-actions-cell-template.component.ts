import { Component } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ActionItem } from '@hcworkspace/sxui/quotes-and-orders/model';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-quotes-and-orders-actions-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'actionsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <dx-drop-down-button
        id="{{ 'quotesAndOrdersActionBtn' + cell.rowIndex }}"
        class="action-btn"
        icon="/assets/images/download-btn.svg"
        [items]="actionItems"
        itemTemplate="dataItems"
        [showArrowIcon]="false"
        [useItemTextAsTitle]="false"
        (onItemClick)="onItemClick()"
        [attr.data-test-field]="'actionButton'"
      >
        <dxo-drop-down-button-drop-down-options
          [wrapperAttr]="{ id: 'quotesAndOrdersActionOptionsWrapper' }"
        ></dxo-drop-down-button-drop-down-options>
        <div *dxTemplate="let item of 'dataItems'" class="quotes-and-orders-action-btn-options">
          <div class="fx-layout-row">
            <div class="item-icon">
              <img id="quotesAndOrdersActionItemIcon" [src]="item.icon" [attr.data-test-field]="'actionItemIcon'" />
            </div>
            <div id="quotesAndOrdersActionItemName" class="item-name" [attr.data-test-field]="'actionItemName'">
              {{ item.name }}
            </div>
          </div>
        </div>
      </dx-drop-down-button>
    </div>
  `,
  standalone: false,
})
export class QuotesAndOrdersActionsCellTemplateComponent {
  private readonly translationBaseSelector = 'quotesAndOrders.quotesAndOrdersListGrid';
  actionItems: ActionItem[] = [];

  constructor(
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  ngOnInit() {
    this.assignActionItems();
  }

  private assignActionItems() {
    this.actionItems = [
      {
        id: 1,
        name: this.getTranslatedValue(this.translationBaseSelector + '.downloadPDF'),
        icon: '/assets/images/download-pdf.svg',
      },
      {
        id: 2,
        name: this.getTranslatedValue(this.translationBaseSelector + '.downloadExcel'),
        icon: '/assets/images/download-excel.svg',
      },
      {
        id: 3,
        name: this.getTranslatedValue(this.translationBaseSelector + '.downloadEDI'),
        icon: '/assets/images/download-edi.svg',
      },
    ];
  }

  getTranslatedValue(key: string) {
    return this.translocoService.translate(key);
  }

  onItemClick() {
    const message: string = this.getTranslatedValue(this.translationBaseSelector + '.fileDownloadedSuccessfully');
    this.toastService.success(message, 'quotesAndOrdersFileDownloadToastSuccess');
  }
}

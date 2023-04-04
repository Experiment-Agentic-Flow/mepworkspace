import { Component } from '@angular/core';
import { ActionItem } from '@hcworkspace/sxui/quotes-and-orders/model';
import { TranslocoService } from '@ngneat/transloco';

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
        (onItemClick)="onItemClick()"
        [showArrowIcon]="false"
        displayExpr="name"
        keyExpr="id"
      >
        <dxo-drop-down-options [wrapperAttr]="{ id: 'quotesAndOrdersActionOptionsWrapper' }"></dxo-drop-down-options>
        <div *dxTemplate="let item of 'dataItems'" class="quotes-and-orders-action-btn-options">
          <div class="fx-layout-row">
            <div class="item-icon">
              <img id="actionItemIcon" [src]="item.icon" />
            </div>
            <div id="actionItemName" class="item-name">{{ item.name }}</div>
          </div>
        </div>
      </dx-drop-down-button>
    </div>
  `,
})
export class QuotesAndOrdersActionsCellTemplateComponent {
  private readonly translationBaseSelector = 'quotesAndOrders.quotesAndOrdersListGrid';
  actionItems: ActionItem[] = [];

  constructor(private translocoService: TranslocoService) {}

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
}

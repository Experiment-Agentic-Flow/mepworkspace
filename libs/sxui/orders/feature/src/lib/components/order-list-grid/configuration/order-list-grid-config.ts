import { Injectable } from '@angular/core';
import { OrderListGridColumnDefinition } from './order-list-grid-column-definition';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class OrderListGridConfig {
  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: OrderListGridColumnDefinition
  ) {}

  private allowedPageSizes: number[] = [25, 50, 100];

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
      paging: this.getPagingConfig(),
      pager: this.getPagerConfig(),
      searchPanel: this.getSearchPanelConfig(),
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.id,
      this.columnDefinitions.supplier,
      this.columnDefinitions.type,
      this.columnDefinitions.projectName,
      this.columnDefinitions.bomName,
      this.columnDefinitions.needByDate,
      this.columnDefinitions.lastModified,
      this.columnDefinitions.totalOrderAmount,
      this.columnDefinitions.totalOfItems,
      this.columnDefinitions.erpSyncStatus,
      this.columnDefinitions.status,
    ];
  }

  private getPagingConfig() {
    return {
      enabled: true,
      pageIndex: 0,
      pageSize: this.allowedPageSizes[0],
    };
  }

  private getPagerConfig() {
    return {
      allowedPageSizes: this.allowedPageSizes,
      showPageSizeSelector: true,
      visible: true,
    };
  }

  private getSearchPanelConfig() {
    return {
      visible: true,
      width: 265,
      placeholder: `${this.translocoService.translate('orders.search')}`,
    };
  }
}

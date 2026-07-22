import { Injectable } from '@angular/core';
import { QuotesAndOrdersListGridColumnDefinition } from './quotes-and-orders-list-grid-column-definition';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class QuotesAndOrdersListGridConfig {
  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: QuotesAndOrdersListGridColumnDefinition
  ) {}

  private allowedPageSizes: number[] = [25, 50, 100];

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
      paging: this.getPagingConfig(),
      pager: this.getPagerConfig(),
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.requestId,
      this.columnDefinitions.requestType,
      this.columnDefinitions.distributorBranch,
      this.columnDefinitions.contractor,
      this.columnDefinitions.needByDate,
      this.columnDefinitions.shipTo,
      this.columnDefinitions.lineCount,
      this.columnDefinitions.totalCost,
      this.columnDefinitions.submittedOn,
      this.columnDefinitions.submittedBy,
      this.columnDefinitions.status,
      this.columnDefinitions.action,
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
}

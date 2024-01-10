import { Injectable } from '@angular/core';
import { PriceFileProcessingListGridColumnDefinition } from './price-file-processing-list-grid-column-definition';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class PriceFileProcessingListGridConfig {
  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: PriceFileProcessingListGridColumnDefinition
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
      this.columnDefinitions.dateProcessed,
      this.columnDefinitions.distributorBranch,
      this.columnDefinitions.fileName,
      this.columnDefinitions.source,
      this.columnDefinitions.totalItems,
      this.columnDefinitions.processedItems,
      this.columnDefinitions.status,
      this.columnDefinitions.hasPriceAlerts,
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

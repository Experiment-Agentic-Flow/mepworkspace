import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { BomListAllGridColumnDefinition } from './bom-list-all-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class BomListAllGridConfig {
  private allowedPageSizes: number[] = [25, 50, 100];

  constructor(private columnDefinitions: BomListAllGridColumnDefinition) {
  }

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
      paging: this.getPagingConfig(),
      pager: this.getPagerConfig(),
    });

  private getPagingConfig() {
    return {
      enabled: true,
      pageIndex: 0,
      pageSize: this.allowedPageSizes[0]
    }
  }

  private getPagerConfig() {
    return {
      allowedPageSizes: this.allowedPageSizes,
      showPageSizeSelector: true,
      visible: true
    }
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.bomName,
      this.columnDefinitions.bomDescription,
      this.columnDefinitions.applicationName,
      this.columnDefinitions.createDate,
      this.columnDefinitions.createdBy,
      this.columnDefinitions.lastUpdatedDate,
    ];
  }
}

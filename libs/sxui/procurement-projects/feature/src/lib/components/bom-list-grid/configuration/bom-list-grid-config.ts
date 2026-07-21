import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { BomListGridColumnDefinition } from './bom-list-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class BomListGridConfig {
  private allowedPageSizes: number[] = [25, 50, 100];

  constructor(private columnDefinitions: BomListGridColumnDefinition) {}

  getGridOptions(isMyBomsPage = false): MEPGridOptions {
    if (isMyBomsPage) {
      return createGridOptions({
        columns: this.getMyBomsGridColumns(),
        paging: this.getPagingConfig(),
        pager: this.getPagerConfig(),
      });
    }
    return createGridOptions({
      columns: this.getDefaultGridColumns(),
      paging: this.getPagingConfig(),
      pager: this.getPagerConfig(),
    });
  }

  private getDefaultGridColumns() {
    return [
      this.columnDefinitions.bomName,
      this.columnDefinitions.bomDescription,
      this.columnDefinitions.applicationName,
      this.columnDefinitions.createDate,
      this.columnDefinitions.createdBy,
      this.columnDefinitions.lastUpdatedDate,
    ];
  }

  private getMyBomsGridColumns() {
    return [
      this.columnDefinitions.bomName,
      this.columnDefinitions.bomDescription,
      this.columnDefinitions.applicationName,
      this.columnDefinitions.projectName,
      this.columnDefinitions.dateCreated,
      this.columnDefinitions.createdBy,
      this.columnDefinitions.lastUpdatedDate,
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

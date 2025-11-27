import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { BranchSearchGridColumnDefinition } from './branch-search-grid-column-definition';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class BranchSearchGridConfig {
  private readonly translationBaseSelector = 'branchSearch.grid';

  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: BranchSearchGridColumnDefinition
  ) {}

  private allowedPageSizes: number[] = [25, 50, 100];

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
      paging: this.getPagingConfig(),
      pager: this.getPagerConfig(),
      noDataText: this.translocoService.translate(`${this.translationBaseSelector}.noDataText`),
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.branchName,
      this.columnDefinitions.branchId,
      this.columnDefinitions.parentId,
      this.columnDefinitions.address,
      this.columnDefinitions.companyPhone,
      this.columnDefinitions.userName,
      this.columnDefinitions.email,
      this.columnDefinitions.branchType,
      this.columnDefinitions.status,
      this.columnDefinitions.actions,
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

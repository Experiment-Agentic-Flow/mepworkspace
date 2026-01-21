import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { BranchSearchGridColumnDefinition } from './branch-search-grid-column-definition';
import { createGridOptions, createLocalStorageLoad, createLocalStorageSave, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Injectable()
export class BranchSearchGridConfig {
  private readonly translationBaseSelector = 'branchSearch.grid';
  private readonly gridStoreKey = `branch-search-grid-state-${this.authenticateApi.userId()}`;

  constructor(
    private authenticateApi: AuthenticateApi,
    public translocoService: TranslocoService,
    public columnDefinitions: BranchSearchGridColumnDefinition
  ) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
      paging: { enabled: false },
      pager: { visible: false },
      noDataText: this.translocoService.translate(`${this.translationBaseSelector}.noDataText`),
      stateStoring: {
        enabled: true,
        type: 'custom',
        storageKey: this.gridStoreKey,
        customSave: createLocalStorageSave({ storageKey: this.gridStoreKey }),
        customLoad: createLocalStorageLoad({ storageKey: this.gridStoreKey })
      },
      wordWrapEnabled: true,
      height: '33vh',
      width: '100%',
      scrolling: { showScrollbar: 'onHover' },
      hoverStateEnabled: true,
      sorting: { mode: 'single' },
      editing: { mode: 'cell' },
      showColumnLines: true,
      showRowLines: true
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
}
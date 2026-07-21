import { Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { UpdateHistoryGridColumnDefinition } from './update-history-grid-column-definition';
import {
  createGridOptions,
  createLocalStorageLoad,
  createLocalStorageSave,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class UpdateHistoryGridConfig {
  private readonly gridStoreKey = `update-history-grid-state-${this.authenticateApi.userId()}`;

  constructor(
    private authenticateApi: AuthenticateApi,
    private columnDefinitions: UpdateHistoryGridColumnDefinition
  ) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
      paging: { enabled: false },
      pager: { visible: false },
      loadPanel: { enabled: false },
      editing: { allowUpdating: false, allowAdding: false, allowDeleting: false },
      stateStoring: {
        enabled: true,
        type: 'custom',
        storageKey: this.gridStoreKey,
        customSave: createLocalStorageSave({ storageKey: this.gridStoreKey }),
        customLoad: createLocalStorageLoad({ storageKey: this.gridStoreKey }),
      },
      wordWrapEnabled: true,
      height: '45vh',
      width: '100%',
      scrolling: { showScrollbar: 'onHover' },
      hoverStateEnabled: true,
      sorting: { mode: 'single' },
      showColumnLines: true,
      showRowLines: true,
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.stage,
      this.columnDefinitions.status,
      this.columnDefinitions.action,
      this.columnDefinitions.editedBy,
      this.columnDefinitions.date,
    ];
  }
}

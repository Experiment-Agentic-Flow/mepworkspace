import { Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { TranslocoService } from '@jsverse/transloco';
import { IntegratedDistributorsGridColumnDefinition } from './integrated-distributors-grid-column-definition';
import {
  createGridOptions,
  createLocalStorageLoad,
  createLocalStorageSave,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { formatDate } from '@angular/common';

@Injectable()
export class IntegratedDistributorsGridConfig {
  private readonly gridStoreKey = `integrated-distributors-grid-state-${this.authenticateApi.userId()}`;
  private readonly translationBaseSelector = 'integratedDistributors.grid';

  constructor(
    private authenticateApi: AuthenticateApi,
    public translocoService: TranslocoService,
    public columnDefinitions: IntegratedDistributorsGridColumnDefinition
  ) {}

  getCustomCellDisplayValue = (cell: any): any => {
    const value = cell.value;
    const dataField = cell.column.dataField;

    const colDef = Object.values(this.columnDefinitions.getGridColumns()).find(
      (def) => typeof def === 'object' && def?.dataField === dataField
    );

    if (!colDef) return value;

    const templateName = colDef.customCellTemplate?.templateName;

    switch (templateName) {
      case 'badgeCellTemplate':
        if (typeof value === 'boolean') {
          return value
            ? this.translocoService.translate(`${this.translationBaseSelector}.cellTrue`)
            : this.translocoService.translate(`${this.translationBaseSelector}.cellFalse`);
        }
        return value;

      case 'dateTimeCellTemplate':
        return value ? formatDate(value + 'Z', 'MM/dd/yyyy HH:mm', 'en-US') : 'N/A';

      case 'urlCellTemplate':
        return value ?? 'N/A';

      default:
        return value;
    }
  };

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.columnDefinitions.getGridColumns(),
      paging: { enabled: false },
      pager: { visible: false },
      stateStoring: {
        enabled: true,
        type: 'custom',
        storageKey: this.gridStoreKey,
        customSave: createLocalStorageSave({ storageKey: this.gridStoreKey }),
        customLoad: createLocalStorageLoad({ storageKey: this.gridStoreKey }),
      },
      wordWrapEnabled: true,
      height: '33vh',
      width: '100%',
      scrolling: { showScrollbar: 'onHover' },
      hoverStateEnabled: true,
      sorting: { mode: 'multiple' },
      editing: { mode: 'cell' },
      showColumnLines: true,
      showRowLines: true,
    });
}

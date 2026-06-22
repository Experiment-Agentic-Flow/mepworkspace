import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Drawing } from 'libs/shared/estimating/drawings/model/src/lib/models/drawing-model';
import { featureScopeName } from '../../../transloco.scope';

@Injectable()
export class VersionDrawingsSelectionGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name', // drawing name
      caption: this.translocoService.translate(`${featureScopeName}.batchDrawingVersioning.currentVersionsColumnLabel`),
      sortOrder: 'asc',
      sortingMethod: this.sortingMethod,
      allowSorting: true,
      width: '100%',
      allowSearch: true,
      allowFiltering: true,
      calculateCellValue: (rowData: Drawing) => {
        let name = rowData?.name;
        if (rowData?.numberText && name) {
          name = `${rowData.numberText} - ${name}`;
        }
        return name?.length > 250 ? name.substr(0, 250) : name;
      },
    });
  }

  readonly sortingMethod = (value1: string, value2: string): number => {
    if (!value1 && value2) return -1;
    if (!value1 && !value2) return 0;
    if (value1 && !value2) return 1;
    return value1.localeCompare(value2, undefined, { numeric: true, sensitivity: 'base' });
  };
}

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
}

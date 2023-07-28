import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../../transloco.scope';

@Injectable()
export class DrawingsSelectionGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate(`${featureScopeName}.autoRenameSelectDrawings.grid.drawingName`),
      width: '75%',
    });
  }

  get isCurrentDrawing(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'isActive',
      caption: '',
      width: '25%',
      customizeText: (data) => {
        return data.value
          ? this.translocoService.translate(`${featureScopeName}.autoRenameSelectDrawings.grid.currentDrawing`)
          : '';
      },
    });
  }
}

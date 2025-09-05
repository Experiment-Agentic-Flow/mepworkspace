import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../../../transloco.scope';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';

@Injectable()
export class DrawingsSelectionGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate(`${featureScopeName}.autoRenameSelectDrawings.grid.drawingName`),
      width: '75%',
      customCellTemplate: {
        templateName: 'drawingFullNameCellTemplate',
        component: DrawingFullNameCellTemplateComponent,
      }
    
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

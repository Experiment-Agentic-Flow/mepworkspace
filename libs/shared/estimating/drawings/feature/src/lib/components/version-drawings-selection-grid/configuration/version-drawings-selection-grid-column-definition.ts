import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../../transloco.scope';

@Injectable()
export class VersionDrawingsSelectionGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name', // drawing name
      caption: this.translocoService.translate(`${featureScopeName}.batchDrawingVersioning.currentVersionsColumnLabel`),
      width: '100%',
      allowSearch: true,
      allowFiltering: true,
      customCellTemplate: {
        templateName: 'drawingFullNameCellTemplate',
        component: DrawingFullNameCellTemplateComponent,
      },
    });
  }
}

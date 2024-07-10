import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LinkedDrawingsCellTemplateComponent } from '../templates/linked-drawings-cell-template/linked-drawings-cell-template.component';

@Injectable()
export class VersionDrawingsLinkedGridColumnDefinition {
  constructor() {}

  get linkedNames(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'drawingNamesTooltip',
      cssClass: 'read-only-cell',
      width: '100%',
      allowSearch: false,
      allowFiltering: false,
      allowEditing: false,
      customCellTemplate: {
        templateName: 'linkedDrawingsCellTemplate',
        component: LinkedDrawingsCellTemplateComponent,
      },  
    });
  }
}

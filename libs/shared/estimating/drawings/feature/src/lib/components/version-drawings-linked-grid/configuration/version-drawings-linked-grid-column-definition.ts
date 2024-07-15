import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LinkedDrawingsCellTemplateComponent } from '../templates/linked-drawings-cell-template/linked-drawings-cell-template.component';
import { UnlinkDrawingsCellTemplateComponent } from '../templates/unlink-drawings-cell-template/unlink-drawings-cell-template.component';

@Injectable()
export class VersionDrawingsLinkedGridColumnDefinition {
  constructor() {}

  get linkedNames(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'drawingNamesTooltip',
      cssClass: 'read-only-cell',
      width: '85%',
      allowSearch: false,
      allowFiltering: false,
      allowEditing: false,
      customCellTemplate: {
        templateName: 'linkedDrawingsCellTemplate',
        component: LinkedDrawingsCellTemplateComponent,
      },  
    });
  }

  get unlink(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'showUnlinkButton',
      cssClass: 'read-only-cell',
      width: '15%',
      minWidth: 50,
      allowSearch: false,
      allowFiltering: false,
      allowEditing: false,
      customCellTemplate: {
        templateName: 'unlinkDrawingsCellTemplate',
        component: UnlinkDrawingsCellTemplateComponent,
      },  
    });
  }
}

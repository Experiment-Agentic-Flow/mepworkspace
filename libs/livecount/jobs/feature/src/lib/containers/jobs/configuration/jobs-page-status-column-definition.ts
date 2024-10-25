import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { StatusCellTemplateComponent } from './templates/status-cell-template/status-cell-template.component';

@Injectable({ providedIn: 'root' })
export class JobsPageStatusColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  status = createColumnOptions({
    dataField: 'status',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.status'),
    cssClass: 'editable-dropdown-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
    width: '20%',
    customCellTemplate: {
      templateName: 'statusCellTemplate',
      component: StatusCellTemplateComponent,
    },
  });
}

import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { StatusLookupCellTemplateComponent } from './templates/status-cell-lookup-template/status-cell-lookup-template.component';
import { StatusCellTemplateComponent } from './templates/status-cell-template/status-cell-template.component';

@Injectable({ providedIn: 'root' })
export class JobsPageStatusColumnDefinition {
  statusItems = [
    {
      id: 'None',
      value: this.translocoService.translate('modelsFeature.newModelList.modelStatus.none'),
    },
    {
      id: 'InProgress',
      value: 'InProgress',
    },
    {
      id: 'ReadyForEstimating',
      value: 'ReadyForEstimating',
    },
    {
      id: 'Completed',
      value: 'Completed',
    },
  ];
  constructor(private translocoService: TranslocoService) {}

  status = createColumnOptions({
    allowEditing: true,
    dataField: 'status',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.status'),
    cssClass: 'editable-dropdown-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
    width: '15%',
    // lookup: {
    //   dataSource: this.statusItems,
    //   displayExpr: 'value',
    //   valueExpr: 'id',
    // },
    customCellTemplate: {
      templateName: 'statusCellTemplate',
      component: StatusCellTemplateComponent,
    },
    customEditCellTemplate: {
      templateName: 'statusCellLookupTemplate',
      component: StatusLookupCellTemplateComponent,
    },
    
  });
}

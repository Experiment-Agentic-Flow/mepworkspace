import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { ModifiedByCellTemplateComponent } from '../../../../../../../../shared/projects/feature/src/lib/components/projects-grid/configuration/grid-templates/modified-by-cell-template.component';

@Injectable({
  providedIn: 'root',
})
export class ProjectsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('name'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '20%',
  });

  startDate = createColumnOptions({
    dataField: 'startDate',
    dataType: 'date',
    format: this.translocoService.translate('dateFormat'),
    caption: this.translocoService.translate('startDate'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '20%',
  });

  endDate = createColumnOptions({
    dataField: 'endDate',
    dataType: 'date',
    format: this.translocoService.translate('dateFormat'),
    caption: this.translocoService.translate('endDate'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '20%',
  });

  lastVisited = createColumnOptions({
    dataField: 'lastVisited',
    dataType: 'date',
    format: this.translocoService.translate('dateFormat'),
    caption: this.translocoService.translate('lastVisited'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '20%',
  });

  createdOn = createColumnOptions({
    dataField: 'createdOn',
    dataType: 'date',
    cssClass: 'read-only-cell',
    sortOrder: 'desc',
    visible: false,
  });

  //Havent decided if column should be in the grid yet
  modifiedOn = createColumnOptions({
    dataField: 'modifiedOn',
    dataType: 'date',
    format: this.translocoService.translate('dateFormat'),
    caption: this.translocoService.translate('modifiedOn'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '20%',
  });

  modifiedBy = createColumnOptions({
    dataField: 'modifiedBy',
    caption: this.translocoService.translate('modifiedBy'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '20%',
    customCellTemplate: {
      templateName: 'modifiedByTemplate',
      component: ModifiedByCellTemplateComponent,
    },
  });
}

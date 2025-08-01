import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class ProjectDistributorsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  distributorName = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.distributorsGrid.name'),
    dataField: 'distributor.name',
    sortOrder: 'asc',
  });

  accountId = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.distributorsGrid.accountId'),
    dataField: 'distributor.id',
  });
}

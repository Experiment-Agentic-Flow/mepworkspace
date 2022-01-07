import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class ProjectDistributorsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  distributorName = createColumnOptions({
    dataField: 'name',
    sortOrder: 'asc',
    caption: this.translocoService.translate('procurementProjects.projectDetails.distributorsGrid.name'),
  });

  accountId = createColumnOptions({
    dataField: 'distributorId',
    caption: this.translocoService.translate('procurementProjects.projectDetails.distributorsGrid.accountId'),
  });
}

import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class AllBomsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  bomName = createColumnOptions({
    allowResizing: false,
    allowFiltering: true,
    dataType: 'string',
    minWidth: 240,
    caption: this.translocoService.translate('procurementProjects.projectDetails.allBomsGrid.bomName'),
    dataField: 'name',
    sortOrder: 'asc',
    cssClass: 'read-only-cell',
  });

  projectName = createColumnOptions({
    allowResizing: false,
    allowFiltering: true,
    dataType: 'string',
    minWidth: 240,
    caption: this.translocoService.translate('procurementProjects.projectDetails.allBomsGrid.project'),
    dataField: 'projectName',
    cssClass: 'read-only-cell',
  });

  lastUpdatedDate = createColumnOptions({
    allowResizing: false,
    allowFiltering: true,
    minWidth: 80,
    caption: this.translocoService.translate('procurementProjects.projectDetails.allBomsGrid.lastUpdated'),
    dataType: 'date',
    format: getDateFormatter(false, this.translocoService.getActiveLang()),
    dataField: 'lastUpdatedDate',
    cssClass: 'read-only-cell',
  });
}

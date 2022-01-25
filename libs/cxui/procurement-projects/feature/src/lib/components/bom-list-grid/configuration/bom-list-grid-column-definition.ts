import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class BomListGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  bomName = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.bomName'),
    dataField: 'bomName',
    sortOrder: 'asc',
    minWidth: 100,
    cssClass: 'read-only-cell',
  });

  bomDescription = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.bomDescription'),
    dataField: 'bomDescription',
    cssClass: 'read-only-cell',
    minWidth: 200,
  });

  sourceType = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.sourceType'),
    dataField: 'sourceType',
    cssClass: 'read-only-cell',
  });

  createDate = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.createDate'),
    dataField: 'createDate',
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.dateFormat'),
  });

  createdBy = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.createdBy'),
    dataField: 'createdBy',
    cssClass: 'read-only-cell',
  });

  lastUpdatedDate = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.lastUpdatedDate'),
    dataField: 'lastUpdatedDate',
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.dateFormat'),
  });
}

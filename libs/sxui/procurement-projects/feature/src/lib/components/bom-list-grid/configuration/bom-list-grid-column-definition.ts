import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { BomCellTemplateComponent } from "../templates/bom-cell-template.component";
import { ProjectNameCellTemplateComponent } from "../templates/project-name-cell-template.component";

@Injectable()
export class BomListGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  bomName = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.bomName'),
    dataField: 'name',
    sortOrder: 'asc',
    minWidth: 100,
    cssClass: 'read-only-cell',
    customCellTemplate: {
      templateName: 'bomTemplate',
      component: BomCellTemplateComponent
    },
  });

  bomDescription = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.bomDescription'),
    dataField: 'description',
    cssClass: 'read-only-cell',
    minWidth: 200,
  });

  applicationName = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.sourceType'),
    dataField: 'applicationName',
    cssClass: 'read-only-cell',
  });

  createDate = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.createDate'),
    dataField: 'createdDate',
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.dateFormat'),
  });

  createdBy = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.createdBy'),
    dataField: 'createdByName',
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

  projectName = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.projectName'),
    dataField: 'projectName',
    cssClass: 'read-only-cell',
    customCellTemplate: {
      templateName: 'projectNameTemplate',
      component: ProjectNameCellTemplateComponent
    },
  });

  dateCreated = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.dateCreated'),
    dataField: 'createdDate',
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.translocoService.translate('procurementProjects.projectDetails.bomListGrid.dateFormat'),
  });
}

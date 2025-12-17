import { Injectable } from '@angular/core';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class ProjectsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('projects.name'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '25%',
    allowSearch: true,
  });

  startDate = createColumnOptions({
    dataField: 'startDate',
    dataType: 'date',
    format: this.translocoService.translate('projects.dateDisplayFormat'),
    caption: this.translocoService.translate('projects.startDate'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '10%',
  });

  endDate = createColumnOptions({
    dataField: 'endDate',
    dataType: 'date',
    format: this.translocoService.translate('projects.dateDisplayFormat'),
    caption: this.translocoService.translate('projects.endDate'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '10%',
  });

  lastVisited = createColumnOptions({
    dataField: 'lastVisited',
    dataType: 'date',
    format: this.translocoService.translate('projects.dateDisplayFormat'),
    caption: this.translocoService.translate('projects.lastVisited'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '10%',
  });

  createdOn = createColumnOptions({
    dataField: 'createdOn',
    dataType: 'date',
    cssClass: 'read-only-cell',
    sortOrder: 'desc',
    visible: false,
  });

  modifiedOn = createColumnOptions({
    dataField: 'modifiedOn',
    dataType: 'date',
    format: this.translocoService.translate('projects.dateDisplayFormat'),
    caption: this.translocoService.translate('projects.modificationDate'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '10%',
  });

  modifiedBy = createColumnOptions({
    dataField: 'modifiedBy',
    caption: this.translocoService.translate('projects.modifiedBy'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '15%',
    allowSearch: true,
    //needed because of restrictions when allowSearch, calculateCellValue, remoteOperations true are used together
    calculateDisplayValue: this.modifyByDisplayValue.bind(this),
    calculateCellValue: this.modifyByDisplayValue.bind(this),
  });

  projectOwnership = createColumnOptions({
    dataField: 'projectOwnership',
    caption: this.translocoService.translate('projects.projectOwnership'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '15%',
    allowSearch: true,
    //needed because of restrictions when allowSearch, calculateCellValue, remoteOperations true are used together
    calculateDisplayValue: this.projectOwnershipDisplayValue.bind(this),
    calculateCellValue: this.projectOwnershipDisplayValue.bind(this),
  });

  modifyByDisplayValue(rowData) {
    const project = rowData as ProjectResponse;
    return [project.modifiedBy.firstName, project.modifiedBy.lastName].join(' ').trim();
  }

  projectOwnershipDisplayValue(rowData) {
    const project = rowData as ProjectResponse;
    const account = project.license?.accounts?.[0];
    if (!account) {
      return '';
    }

    return [account.name, account.source].join(' | ').trim();
  }
}

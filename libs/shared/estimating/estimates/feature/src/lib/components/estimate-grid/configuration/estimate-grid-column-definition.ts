import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class EstimateGridColumnDefinition {
  constructor(private translocoService: TranslocoService) { }

  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.name'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
    width: '15%',
  });

  estimateId = createColumnOptions({
    dataField: 'estimateid',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.estimateId'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
    width: '15%',
  });

  status = createColumnOptions({
    dataField: 'status',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.status'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
    calculateCellValue: (rowData) =>
      rowData.status ? this.translocoService.translate(`mepEstimates.status.${rowData.status.toLowerCase()}`) : '',
    width: '15%',
  });

  submitByDate = createColumnOptions({
    dataField: 'dueDate',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.submitByDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: getDateFormatter(false, this.translocoService.getActiveLang()),
    allowSorting: false,
    allowFiltering: false,
    width: '15%',
  });

  industry = createColumnOptions({
    dataField: 'industry',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.industry'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
    calculateCellValue: (rowData) =>
      rowData.industry ? this.translocoService.translate(`mepEstimates.estimates.grid.${rowData.industry.toLowerCase()}`) : '',
    width: '15%',
  });

  createdDate = createColumnOptions({
    dataField: 'createdDate',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.createdDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: getDateFormatter(true, this.translocoService.getActiveLang()),
    allowSorting: false,
    allowFiltering: false,
    sortOrder: 'desc',
    width: '15%',
  });

  lastUpdatedDate = createColumnOptions({
    dataField: 'modifiedDate',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.lastUpdatedDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: getDateFormatter(true, this.translocoService.getActiveLang()),
    allowSorting: false,
    allowFiltering: false,
    sortOrder: 'desc',
  });

  lastOpenedDate = createColumnOptions({
    dataField: 'lastOpenedDate',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.lastOpenedDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: getDateFormatter(false, this.translocoService.getActiveLang()),
    allowSorting: true,
    allowFiltering: false,
    sortOrder: 'desc',
    width: '15%',
  });

  createdBy = createColumnOptions({
    dataField: 'estimatorName',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.createdBy'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
    width: '15%',
  });

  projectName = createColumnOptions({
    dataField: 'projectName',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.projectName'),
    cssClass: 'read-only-cell',
    allowSorting: true,
    allowSearch: true,
    allowFiltering: false,
    width: '15%',
  });

  projectId = createColumnOptions({
    dataField: 'projectId',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.projectName'),
    cssClass: 'read-only-cell',
    allowSorting: true,
    allowSearch: true,
    allowFiltering: false,
    width: '15%',
  });
}

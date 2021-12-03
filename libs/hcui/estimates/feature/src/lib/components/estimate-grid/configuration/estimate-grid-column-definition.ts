import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { DateFnsType } from '../../../models/date-fns-type';
import { parse, toDate, isValid } from 'date-fns';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({
  providedIn: 'root',
})
export class EstimateGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  dateFns: DateFnsType = { isValid, parse, toDate };
  getDateFormatter(includeTime) {
    let dateOptions = {};
    if (includeTime) {
      dateOptions = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' };
    } else {
      dateOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
    }

    const dateFormatter = {
      formatter: (date) => {
        const value = new Intl.DateTimeFormat(this.translocoService.getActiveLang(), dateOptions).format(date);
        return value;
      },
      parser: (value) => {
        const date = this.dateFns.parse(value, 's', new Date());
        return this.dateFns.isValid(date) ? this.dateFns.toDate(date) : '';
      },
    };
    return dateFormatter;
  }
  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.name'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
    width: 400,
  });

  estimateId = createColumnOptions({
    dataField: 'estimateid',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.estimateId'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
    width: 400,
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
     width: 200,
  });

  submitByDate = createColumnOptions({
    dataField: 'dueDate',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.submitByDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.getDateFormatter(false),
    allowSorting: false,
    allowFiltering: false,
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
  });

  createdDate = createColumnOptions({
    dataField: 'createdDate',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.createdDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.getDateFormatter(true),
    allowSorting: false,
    allowFiltering: false,
    sortOrder: 'desc',
  });

  lastUpdatedDate = createColumnOptions({
    dataField: 'modifiedDate',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.lastUpdatedDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.getDateFormatter(true),
    allowSorting: false,
    allowFiltering: false,
    sortOrder: 'desc',
  });

  createdBy = createColumnOptions({
    dataField: 'estimatorName',
    caption: this.translocoService.translate('mepEstimates.estimates.grid.createdBy'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: true,
    allowFiltering: false,
  });
}

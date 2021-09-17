import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { DateFnsType } from '../../../models/date-fns-type';
import { parse, toDate, isValid } from 'date-fns';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { IndustryCellTemplateComponent } from '../templates/industry-cell-template.component';
import { StatusCellTemplateComponent } from '../templates/status-cell-template.component';

@Injectable({
  providedIn: 'root',
})
export class EstimateGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  dateFns: DateFnsType = { isValid, parse, toDate };
  getDateFormatter(includeTime) {
    let dateOptions = {};
    if (includeTime === true) {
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
    caption: this.translocoService.translate('estimates.grid.name'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
    width: 400,
  });
  estimateId = createColumnOptions({
    dataField: 'estimateid',
    caption: this.translocoService.translate('estimates.grid.estimateId'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });
  status = createColumnOptions({
    dataField: 'status',
    caption: this.translocoService.translate('estimates.grid.status'),
    customCellTemplate: {
      templateName: 'statusTemplate',
      component: StatusCellTemplateComponent,
    },
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });
  submitByDate = createColumnOptions({
    dataField: 'dueDate',
    caption: this.translocoService.translate('estimates.grid.submitByDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.getDateFormatter(false),
    allowSorting: false,
    allowFiltering: false,
  });
  industry = createColumnOptions({
    dataField: 'industry',
    caption: this.translocoService.translate('estimates.grid.industry'),
    customCellTemplate: {
      templateName: 'industryTemplate',
      component: IndustryCellTemplateComponent,
    },
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });
  createdDate = createColumnOptions({
    dataField: 'createdDate',
    caption: this.translocoService.translate('estimates.grid.createdDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.getDateFormatter(true),
    allowSorting: false,
    allowFiltering: false,
    sortOrder: 'desc',
  });
  createdBy = createColumnOptions({
    dataField: 'estimatorName',
    caption: this.translocoService.translate('estimates.grid.createdBy'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });
}

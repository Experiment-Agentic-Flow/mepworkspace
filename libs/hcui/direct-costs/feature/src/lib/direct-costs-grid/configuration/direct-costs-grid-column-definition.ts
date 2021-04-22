import { Injectable } from '@angular/core';
import { CategoryCellTemplateComponent, StatusCellTemplateComponent } from '@hcworkspace/hcui/direct-costs/ui';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { parse, toDate, isValid } from 'date-fns';

type dateFnsType = { isValid: Function; parse: Function; toDate: Function };

@Injectable({
  providedIn: 'root',
})
export class DirectCostsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  dateFns: dateFnsType = { isValid, parse, toDate };
  public static dateOptions = { year: 'numeric', month: '2-digit', day: '2-digit' } as const;

  dateFormatter = {
    formatter: (date) => {
      const value = new Intl.DateTimeFormat(
        this.translocoService.getActiveLang(),
        DirectCostsGridColumnDefinition.dateOptions
      ).format(date);
      return value;
    },
    parser: (value) => {
      const date = this.dateFns.parse(value, 's', new Date());
      return this.dateFns.isValid(date) ? this.dateFns.toDate(date) : '';
    },
  };

  category = createColumnOptions({
    dataField: 'category',
    caption: this.translocoService.translate('directCosts.grid.category'),
    customCellTemplate: {
      templateName: 'categoryTemplate',
      component: CategoryCellTemplateComponent,
    },
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });

  description = createColumnOptions({
    dataField: 'description',
    caption: this.translocoService.translate('directCosts.grid.description'),
    width: 300,
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });

  status = createColumnOptions({
    dataField: 'status',
    caption: this.translocoService.translate('directCosts.grid.status'),
    customCellTemplate: {
      templateName: 'statusTemplate',
      component: StatusCellTemplateComponent,
    },
    width: 300,
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });

  creationDate = createColumnOptions({
    dataField: 'creationDate',
    caption: this.translocoService.translate('directCosts.grid.creationDate'),
    width: 300,
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.dateFormatter,
    allowSorting: false,
    allowFiltering: false,
  });

  approvedDate = createColumnOptions({
    dataField: 'approvedDate',
    caption: this.translocoService.translate('directCosts.grid.approvedDate'),
    width: 300,
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: this.dateFormatter,
    allowSorting: false,
    allowFiltering: false,
  });

  total = createColumnOptions({
    dataField: 'total',
    alignment: 'right',
    headerCellTemplate: 'currencyHeaderCell',
    caption: this.translocoService.translate('directCosts.grid.total'),
    width: 300,
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: false,
  });
}

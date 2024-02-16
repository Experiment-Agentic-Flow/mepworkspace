import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class WbsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  treeName = createColumnOptions({
    dataField: 'treeName',
    caption: this.translocoService.translate('wbs.grid.name'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: false,
    allowFiltering: false,
  });

  industry = createColumnOptions({
    dataField: 'industry',
    caption: this.translocoService.translate('wbs.grid.industry'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: false,
    allowFiltering: false,
  });
}

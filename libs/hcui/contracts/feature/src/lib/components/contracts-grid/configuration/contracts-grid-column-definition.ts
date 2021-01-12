import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class ContractsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}
  id = createColumnOptions({
    dataField: 'id',
    caption: this.translocoService.translate('contracts.grid.id'),
    allowSorting: false
  });

  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('contracts.grid.name'),
    allowSorting: false
  });

  description = createColumnOptions({
    dataField: 'description',
    caption: this.translocoService.translate('contracts.grid.description'),
    allowSorting: false,
    cssClass: 'text-truncate'
  });

  creationDate = createColumnOptions({
    dataField: 'creationDate',
    caption: this.translocoService.translate('contracts.grid.creationDate'),
    allowSorting: true
  });

  status = createColumnOptions({
    dataField: 'status',
    caption: this.translocoService.translate('contracts.grid.status'),
    allowSorting: false
  });
}

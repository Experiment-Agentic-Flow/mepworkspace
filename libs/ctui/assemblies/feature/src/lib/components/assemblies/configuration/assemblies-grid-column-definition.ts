import { Injectable } from '@angular/core';
import { createColumnOptions, DateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class AssembliesGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  description = createColumnOptions({
    caption: this.translocoService.translate('assemblies.assembliesGrid.description'),
    dataField: 'description',
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
  });

  creationDate = createColumnOptions({
    dataField: 'creationDate',
    caption: this.translocoService.translate('assemblies.assembliesGrid.creationDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: DateFormatter.getDateFormatter(true, this.translocoService.getActiveLang()),
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
  });

  createdBy = createColumnOptions({
    dataField: 'ownerName',
    caption: this.translocoService.translate('assemblies.assembliesGrid.createdBy'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: false,
    allowFiltering: false,
  });

  modificationDate = createColumnOptions({
    dataField: 'modificationDate',
    caption: this.translocoService.translate('assemblies.assembliesGrid.modificationDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: DateFormatter.getDateFormatter(true, this.translocoService.getActiveLang()),
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
  });

  modifiedBy = createColumnOptions({
    dataField: 'modifiedBy',
    caption: this.translocoService.translate('assemblies.assembliesGrid.modifiedBy'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: false,
    allowFiltering: false,
  });
}

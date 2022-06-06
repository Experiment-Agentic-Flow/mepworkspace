import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({ providedIn: 'root' })
export class AssembliesGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  description = createColumnOptions({
    caption: this.translocoService.translate('assemblies.assembliesGrid.description'),
    dataField: 'assemblyDescription',
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    width: '20%',
  });

  creationDate = createColumnOptions({
    dataField: 'creationDate',
    caption: this.translocoService.translate('assemblies.assembliesGrid.creationDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: getDateFormatter(true, this.translocoService.getActiveLang()),
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    width: '20%',
  });

  createdBy = createColumnOptions({
    dataField: 'createdBy',
    caption: this.translocoService.translate('assemblies.assembliesGrid.createdBy'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: false,
    allowFiltering: false,
    width: '20%',
  });

  modificationDate = createColumnOptions({
    dataField: 'modificationDate',
    caption: this.translocoService.translate('assemblies.assembliesGrid.modificationDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: getDateFormatter(true, this.translocoService.getActiveLang()),
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    width: '20%',
  });

  modifiedBy = createColumnOptions({
    dataField: 'modifiedBy',
    caption: this.translocoService.translate('assemblies.assembliesGrid.modifiedBy'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowSearch: false,
    allowFiltering: false,
    width: '20%',
  });
}

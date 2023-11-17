import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({ providedIn: 'root' })
export class AssembliesGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {
    console.log("c-tor configurations");
  }

  get description() {
    return createColumnOptions({
      caption: this.translocoService.translate('assemblies.assembliesGrid.description'),
      dataField: 'assetName',
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      width: '33%',
    });
  }

  get creationDate (){ 
    return createColumnOptions({
    dataField: 'createdDate',
    caption: this.translocoService.translate('assemblies.assembliesGrid.creationDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: getDateFormatter(true, this.translocoService.getActiveLang()),
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    width: '33%',
  });
  }

 get  modificationDate() {
  return  createColumnOptions({
    dataField: 'modifiedDate',
    caption: this.translocoService.translate('assemblies.assembliesGrid.modificationDate'),
    cssClass: 'read-only-cell',
    dataType: 'date',
    format: getDateFormatter(true, this.translocoService.getActiveLang()),
    allowResizing: false,
    allowSorting: false,
    allowFiltering: false,
    width: '33%',
  });
}

}


import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';


@Injectable({
    providedIn: 'root',
  })
export class ContactsColumnDefinition {
    constructor(private translocoService: TranslocoService) {}

    name = createColumnOptions({
        dataField: 'name',
        caption: this.translocoService.translate('contacts.name'),
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: true,
        allowFiltering: false,
        //width: 200, 
        calculateCellValue: (rowData) =>
         [rowData.firstName, rowData.lastName].join(' ').trim(),
    });

    email = createColumnOptions({
        dataField: 'email',
        caption: this.translocoService.translate('contacts.email'),
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: true,
        allowFiltering: false,
        //width: 200,
    });

    company = createColumnOptions({
        dataField: 'company',
        caption: this.translocoService.translate('contacts.company'),
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: true,
        allowFiltering: false,
        //width: 200,
      });
}

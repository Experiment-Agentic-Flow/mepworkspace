import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class DistributorsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get distributorId(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorId',
      caption: this.translocoService.translate('distributorManagement.distributorId'),
      sortOrder: 'asc',
      allowSorting: true,
    });
  }

  get distributorName(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorName',
      allowEditing: false,
      caption: this.translocoService.translate('distributorManagement.distributorName'),
    });
  }

  get distributorAddress(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorAddress',
      allowEditing: false,
      caption: this.translocoService.translate('distributorManagement.distributorAddress'),
      sortIndex: 1,
      sortOrder: 'asc',
    });
  }

  get statusChangeDate(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'statusChangeDate',
      allowEditing: false,
      caption: this.translocoService.translate('distributorManagement.statusChangeDate'),
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      allowEditing: false,
      caption: this.translocoService.translate('distributorManagement.status'),
    });
  }
}

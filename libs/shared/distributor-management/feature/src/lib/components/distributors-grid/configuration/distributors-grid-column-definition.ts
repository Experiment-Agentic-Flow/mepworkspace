import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class DistributorsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get distributorId(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorId',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorId'),
    });
  }

  get distributorName(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorName',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorName'),
    });
  }

  get distributorAddress(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorAddress',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorAddress'),
    });
  }

  get statusChangeDate(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'statusChangeDate',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.statusChangeDate'),
    });
  }

  // get status(): MEPColumnOptions {
  //   return createColumnOptions({
  //     dataField: 'status',
  //     caption: this.translocoService.translate('distributorManagement.distributorsGrid.status'),
  //   });
  // }
}

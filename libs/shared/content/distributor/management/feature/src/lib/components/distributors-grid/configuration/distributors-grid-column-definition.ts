import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { DistributorStatusCellTemplateComponent } from '../templates/distributor-status-cell-template.component';

@Injectable()
export class DistributorsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get distributorId(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorId',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorId'),
    });
  }

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorName'),
      sortIndex: 0,
      sortOrder: 'asc',
    });
  }

  get distributorAddress(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorAddress',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorAddress'),
      calculateDisplayValue: this.getDistributorAddress.bind(this),
    });
  }

  get statusDate(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'statusDate',
      dataType: 'datetime',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.statusChangeDate'),
      format: this.translocoService.translate('dateTimeFormat'),
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      customCellTemplate: {
        templateName: 'statusTemplate',
        component: DistributorStatusCellTemplateComponent,
      },
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.status'),
    });
  }

  getDistributorAddress(value) {
    return value.address1 + (value.address2 != undefined ? ', ' + value.address2 : '');
  }
}

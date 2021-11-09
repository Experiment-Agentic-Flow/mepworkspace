import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { DistributorStatusCellTemplateComponent } from '../../distributors-grid/templates/distributor-status-cell-template.component';

@Injectable()
export class AddDistributorGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorName'),
      sortIndex: 0,
      sortOrder: 'asc',
    });
  }

  get distributorId(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorId',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorId'),
    });
  }

  get distributorAddress(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributorAddress',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorAddress'),
      calculateDisplayValue: this.getDistributorAddress.bind(this),
    });
  }

  get distance(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distance',
      caption: this.translocoService.translate('distributorManagement.addDistributors.distance'),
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

import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { DistributorStatusCellTemplateComponent } from '../../distributors-grid/templates/distributor-status-cell-template.component';
import { DistributorAddressCellTemplateComponent } from '@hcworkspace/shared/content/distributor/shared/ui';
import { DistributorDistanceCellTemplateComponent } from '../templates/distributor-distance-cell-template.component';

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
      customCellTemplate: {
        templateName: 'addressTemplate',
        component: DistributorAddressCellTemplateComponent,
      },
    });
  }

  get distance(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distance',
      customCellTemplate: {
        templateName: 'distanceTemplate',
        component: DistributorDistanceCellTemplateComponent,
      },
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
}

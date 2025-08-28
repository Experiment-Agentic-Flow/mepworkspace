import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { RelationshipStatusCellTemplateComponent } from '../templates/relationship-status-cell-template.component';
import { DistributorAddressCellTemplateComponent } from '@hcworkspace/shared/content/distributor/shared/ui';
import { StateService } from '../../../application-services/state.service';
import { DistributorActionsCellTemplateComponent } from '../templates/distributor-actions-cell-template.component';
import { EmailAddressesCellTemplateComponent } from '../templates/email-addresses-cell-template.component';

@Injectable()
export class DistributorsGridColumnDefinition {

  constructor(private translocoService: TranslocoService, private stateService: StateService) {}

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'distributor.name',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.distributorName'),
      sortIndex: 0,
      sortOrder: 'asc',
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

  get emailAddresses(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'emailAddresses',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.emailAddresses'),
      customCellTemplate: {
        templateName: 'emailAddressesTemplate',
        component: EmailAddressesCellTemplateComponent,
      }
    });
  }

  get vendorCode(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'erpVendorCode',
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.vendorCode')
    });
  }

  get statusUtc(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'statusUtc',
      dataType: 'datetime',
      format: this.translocoService.translate('dateTimeFormat'),
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.statusChangeDate'),
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      customCellTemplate: {
        templateName: 'statusTemplate',
        component: RelationshipStatusCellTemplateComponent,
      },
      caption: this.translocoService.translate('distributorManagement.distributorsGrid.status'),
    });
  }

  get actions(): MEPColumnOptions {
    return createColumnOptions({
      dataField:'actions',
      customCellTemplate: {
        templateName: 'actionsTemplate',
        component: DistributorActionsCellTemplateComponent,
      }
    });
  }
}

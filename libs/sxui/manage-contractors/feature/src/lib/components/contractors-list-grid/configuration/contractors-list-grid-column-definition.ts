import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Injectable } from '@angular/core';
import { ContractorGroupHeaderCustomCellTemplateComponent } from '../templates/contractor-group-header-cell-template.component';
import { ContractorStatusCellTemplateComponent } from '../templates/contractor-status-cell-template.component';
import { ContractorActionsCellTemplateComponent } from '../templates/contractor-actions-cell-template.component';
import { ContractorStatusDateCellTemplateComponent } from '../templates/contractor-status-date-cell-template.component';
import { ContractorCustomCellTemplateComponent } from '../templates/contractor-custom-cell-template.component';
import { ContractorHeaderCustomCellTemplateComponent } from '../templates/contractor-header-custom-cell-template';

@Injectable()
export class ContractorsListGridColumnDefinition {
  private readonly translationBaseSelector = 'manageContractors.contractorsListGrid';

  constructor(private translocoService: TranslocoService) {}

  get supplier() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.supplier`),
      dataField: 'supplier',
      name: 'groupHeaderSupplier',
      customHeaderCellTemplate: {
        templateName: 'customGroupHeaderCellTemplate',
        component: ContractorGroupHeaderCustomCellTemplateComponent,
      },
      columns: [this.branch, this.supplierAddress],
    });
  }

  get contractor() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.contractor`),
      dataField: 'contractor',
      name: 'groupHeaderContractor',
      customHeaderCellTemplate: {
        templateName: 'customGroupHeaderCellTemplate',
        component: ContractorGroupHeaderCustomCellTemplateComponent,
      },
      columns: [this.contractorName, this.user, this.companyAddress],
    });
  }

  get relationship() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.relationship`),
      dataField: 'relationship',
      name: 'groupHeaderRelationship',
      customHeaderCellTemplate: {
        templateName: 'customGroupHeaderCellTemplate',
        component: ContractorGroupHeaderCustomCellTemplateComponent,
      },
      columns: [this.status, this.statusDate, this.priceColumn, this.actions],
    });
  }

  get branch() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.branch`),
      dataField: 'branch',
      name: 'branch',
      sortOrder: 'asc',
      allowFiltering: true,
      filterType: 'exclude',
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: ContractorCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: ContractorHeaderCustomCellTemplateComponent,
      },
    });
  }

  get supplierAddress() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.address`),
      dataField: 'address',
      name: 'address',
      filterType: 'exclude',
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: ContractorCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: ContractorHeaderCustomCellTemplateComponent,
      },
    });
  }

  get contractorName() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.contractorName`),
      dataField: 'contractorName',
      name: 'contractorName',
      filterType: 'exclude',
      allowFiltering: true,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: ContractorCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: ContractorHeaderCustomCellTemplateComponent,
      },
    });
  }

  get user() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.user`),
      dataField: 'user',
      name: 'user',
      filterType: 'exclude',
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: ContractorCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: ContractorHeaderCustomCellTemplateComponent,
      },
    });
  }

  get companyAddress() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.companyAddress`),
      dataField: 'companyAddress',
      name: 'companyAddress',
      filterType: 'exclude',
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: ContractorCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: ContractorHeaderCustomCellTemplateComponent,
      },
    });
  }

  get status() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
      dataField: 'status',
      name: 'status',
      filterType: 'exclude',
      allowFiltering: true,
      customCellTemplate: {
        templateName: 'statusTemplate',
        component: ContractorStatusCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: ContractorHeaderCustomCellTemplateComponent,
      },
    });
  }

  get statusDate() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.statusDate`),
      dataField: 'statusDate',
      name: 'statusDate',
      filterType: 'exclude',
      allowHeaderFiltering: false,
      sortingMethod: this.onSortingMethod,
      customCellTemplate: {
        templateName: 'statusDateTemplate',
        component: ContractorStatusDateCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: ContractorHeaderCustomCellTemplateComponent,
      },
    });
  }

  get priceColumn() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.priceColumn`),
      dataField: 'priceColumn',
      name: 'priceColumn',
      filterType: 'exclude',
      allowFiltering: true,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: ContractorCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: ContractorHeaderCustomCellTemplateComponent,
      },
    });
  }

  get actions() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.actions`),
      dataField: 'actions',
      name: 'actions',
      allowHeaderFiltering: false,
      allowSorting: false,
      customCellTemplate: {
        templateName: 'actionsTemplate',
        component: ContractorActionsCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: ContractorHeaderCustomCellTemplateComponent,
      },
    });
  }

  onSortingMethod(value1, value2) {
    const statusDate1 = new Date(value1);
    const statusDate2 = new Date(value2);
    return statusDate1 > statusDate2 ? -1 : statusDate1 < statusDate2 ? 1 : 0;
  }
}

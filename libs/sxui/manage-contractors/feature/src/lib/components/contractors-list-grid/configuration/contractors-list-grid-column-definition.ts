import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { ContractorBranchCellTemplateComponent } from '../templates/contractor-branch-cell-template.component';
import { ContractorNameCellTemplateComponent } from '../templates/contractor-name-cell-template.component';
import { ContractorStatusCellTemplateComponent } from '../templates/contractor-status-cell-template.component';
import { ContractorActionsCellTemplateComponent } from '../templates/contractor-actions-cell-template.component';
import { ContractorStatusDateCellTemplateComponent } from '../templates/contractor-status-date-cell-template.component';

@Injectable()
export class ContractorsListGridColumnDefinition {
  private readonly translationBaseSelector = 'manageContractors.contractorsListGrid';

  constructor(private translocoService: TranslocoService) {}


  get supplier() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowSorting: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.supplier`),
      columns : [
        this.branch, 
        this.address
      ]
    })
  }

  get contractor() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowSorting: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.contractor`),
      columns : [
        this.contractorName, 
        this.user, 
        this.companyAddress
      ]
    })
  }

  get relationship() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowSorting: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.relationship`),
      columns : [
        this.status, 
        this.statusDate, 
        this.priceColumn,
        this.actions
      ]
    })
  }

  get branch() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.branch`),
      dataField: 'branch',
      name: 'branch',
      sortOrder: 'asc',
      sortIndex: 0,
      customCellTemplate: {
        templateName: 'branchTemplate',
        component: ContractorBranchCellTemplateComponent
      },
    });
  }

  get address() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.address`),
      dataField: 'address',
      name: 'address',
      sortOrder: 'asc',
      sortIndex: 1
    });
  }

  get contractorName() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.contractorName`),
      dataField: 'contractorName',
      name: 'contractorName',
      sortOrder: 'asc',
      sortIndex: 2,
      customCellTemplate : {
        templateName: 'contractorNameTemplate',
        component: ContractorNameCellTemplateComponent
      },
    });
  }

  get user() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.user`),
      dataField: 'user',
      name: 'user',
      sortOrder: 'asc',
      sortIndex: 3
    });
  }

  get companyAddress() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.companyAddress`),
      dataField: 'companyAddress',
      name: 'companyAddress',
      sortOrder: 'asc',
      sortIndex: 4
    });
  }

  get status() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
      dataField: 'status',
      name: 'status',
      sortOrder: 'asc',
      sortIndex: 5,
      minWidth: 180,
      customCellTemplate : {
        templateName: 'statusTemplate',
        component: ContractorStatusCellTemplateComponent
      },
    });
  }

  get statusDate() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.statusDate`),
      dataField: 'statusDate',
      name: 'statusDate',
      sortOrder: 'asc',
      sortIndex: 6,
      minWidth: 150,
      customCellTemplate : {
        templateName: 'statusDateTemplate',
        component: ContractorStatusDateCellTemplateComponent
      },
      sortingMethod(value1, value2) {
        const statusDate1 = new Date(value1);
        const statusDate2 = new Date(value2);
        return statusDate1 > statusDate2 ? -1 : statusDate1 < statusDate2 ? 1 : 0;
      },
    });
  }

  get priceColumn() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.priceColumn`),
      dataField: 'priceColumn',
      name: 'priceColumn',
      sortOrder: 'asc',
      sortIndex: 7,
      minWidth: 150,
    });
  }

  get actions() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.actions`),
      dataField: 'actions',
      name: 'actions',
      allowSorting: false,
      minWidth: 180,
      customCellTemplate : {
        templateName: 'actionsTemplate',
        component: ContractorActionsCellTemplateComponent
      },
    });
  }
}

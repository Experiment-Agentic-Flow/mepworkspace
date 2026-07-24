import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ActionsCellTemplateComponent } from '../templates/actions-cell-template.component';
import { StatusCellTemplateComponent } from '../templates/status-cell-template.component';
import { TooltipCellTemplateComponent } from '../templates/tooltip-cell-template.component';
import { AddressCellTemplateComponent } from '../templates/address-cell-template.component';
import { PhoneCellTemplateComponent } from '../templates/phone-cell-template.component';
import { UserNameCellTemplateComponent } from '../templates/user-name-cell-template.component';
import { EmailAddressCellTemplateComponent } from '../templates/email-address-cell-template.component';

@Injectable()
export class BranchSearchGridColumnDefinition {
  private readonly translationBaseSelector = 'branchSearch.grid';

  constructor(private translocoService: TranslocoService) {}

  get branchName() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.branchName`),
      dataField: 'companyName',
      name: 'branchName',
      minWidth: 400,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'tooltipTemplate',
        component: TooltipCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get branchId() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.branchId`),
      dataField: 'tsoCompanyId',
      name: 'branchId',
      minWidth: 120,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get parentId() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.parentId`),
      dataField: 'tsoParentCompanyId',
      name: 'parentId',
      minWidth: 120,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get address() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.address`),
      dataField: 'addresses',
      name: 'address',
      minWidth: 300,
      visible: true,
      allowSorting: false,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'addressTemplate',
        component: AddressCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get companyPhone() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.companyPhone`),
      dataField: 'phones',
      name: 'companyPhone',
      minWidth: 160,
      visible: true,
      allowSorting: false,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'phoneTemplate',
        component: PhoneCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get userName() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.userName`),
      dataField: 'users',
      name: 'userName',
      minWidth: 10,
      visible: true,
      allowSorting: false,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'userNameTemplate',
        component: UserNameCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get email() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.email`),
      dataField: 'users',
      name: 'email',
      minWidth: 225,
      visible: true,
      allowSorting: false,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'emailAddressTemplate',
        component: EmailAddressCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get branchType() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.branchType`),
      dataField: 'companyHierarchyLevel',
      name: 'branchType',
      minWidth: 150,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get status() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
      dataField: 'companyStatus',
      name: 'status',
      minWidth: 100,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'statusTemplate',
        component: StatusCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get actions() {
    return createColumnOptions({
      alignment: 'center',
      caption: this.translocoService.translate(`${this.translationBaseSelector}.actions`),
      dataField: 'actions',
      name: 'actions',
      minWidth: 100,
      visible: true,
      allowSorting: false,
      allowResizing: false,
      allowFiltering: false,
      allowReordering: false,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: false,
      allowHiding: false,
      fixed: true,
      fixedPosition: 'right',
      customCellTemplate: {
        templateName: 'actionsTemplate',
        component: ActionsCellTemplateComponent,
      },
    });
  }
}

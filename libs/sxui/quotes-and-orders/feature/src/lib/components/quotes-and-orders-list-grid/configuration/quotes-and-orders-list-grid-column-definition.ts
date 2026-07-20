import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Injectable } from '@angular/core';
import { QuotesAndOrdersCustomCellTemplateComponent } from '../templates/quotes-and-orders-custom-cell-template.component';
import { QuotesAndOrdersHeaderCustomCellTemplateComponent } from '../templates/quotes-and-orders-header-custom-cell-template';
import { QuotesAndOrdersDateCellTemplateComponent } from '../templates/quotes-and-orders-date-cell-template.component';
import { QuotesAndOrdersStatusCellTemplateComponent } from '../templates/quotes-and-orders-status-cell-template.component';
import { QuotesAndOrdersActionsCellTemplateComponent } from '../templates/quotes-and-orders-actions-cell-template.component';

@Injectable()
export class QuotesAndOrdersListGridColumnDefinition {
  private readonly translationBaseSelector = 'quotesAndOrders.quotesAndOrdersListGrid';

  constructor(private translocoService: TranslocoService) {}

  get requestId() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.requestId`),
      dataField: 'requestId',
      name: 'requestId',
      sortOrder: 'asc',
      filterType: 'exclude',
      minWidth: 150,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: QuotesAndOrdersCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get requestType() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.requestType`),
      dataField: 'requestType',
      name: 'requestType',
      filterType: 'exclude',
      minWidth: 160,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: QuotesAndOrdersCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get distributorBranch() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.distributorBranch`),
      dataField: 'distributorBranch',
      name: 'distributorBranch',
      filterType: 'exclude',
      minWidth: 190,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: QuotesAndOrdersCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get contractor() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.contractor`),
      dataField: 'contractor',
      name: 'contractor',
      filterType: 'exclude',
      minWidth: 150,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: QuotesAndOrdersCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get needByDate() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.needByDate`),
      dataField: 'needByDate',
      dataType: 'date',
      name: 'needByDate',
      filterType: 'exclude',
      minWidth: 170,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'dateTemplate',
        component: QuotesAndOrdersDateCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get shipTo() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.shipTo`),
      dataField: 'shipTo',
      name: 'shipTo',
      filterType: 'exclude',
      minWidth: 150,
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: QuotesAndOrdersCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get lineCount() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.lineCount`),
      dataField: 'lineCount',
      name: 'lineCount',
      filterType: 'exclude',
      alignment: 'right',
      minWidth: 150,
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: QuotesAndOrdersCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get totalCost() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.totalCost`),
      dataField: 'totalCost',
      name: 'totalCost',
      filterType: 'exclude',
      alignment: 'right',
      minWidth: 130,
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: QuotesAndOrdersCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get submittedOn() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.submittedOn`),
      dataField: 'submittedOn',
      name: 'submittedOn',
      filterType: 'exclude',
      alignment: 'right',
      minWidth: 150,
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'dateTemplate',
        component: QuotesAndOrdersDateCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get submittedBy() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.submittedBy`),
      dataField: 'submittedBy',
      name: 'submittedBy',
      filterType: 'exclude',
      minWidth: 170,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: QuotesAndOrdersCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get status() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
      dataField: 'status',
      name: 'status',
      filterType: 'exclude',
      minWidth: 150,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'statusCellTemplate',
        component: QuotesAndOrdersStatusCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }

  get action() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.action`),
      dataField: 'action',
      name: 'action',
      filterType: 'exclude',
      minWidth: 100,
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'actionsTemplate',
        component: QuotesAndOrdersActionsCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: QuotesAndOrdersHeaderCustomCellTemplateComponent,
      },
    });
  }
}

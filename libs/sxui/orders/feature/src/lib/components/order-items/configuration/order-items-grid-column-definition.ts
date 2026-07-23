import { Injectable } from '@angular/core';
import { createColumnOptions, createRangeRule, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { OrderItemsCellTemplateComponent } from '../templates/order-items-cell-template.component';
import { OrderItemsResolutionCellTemplateComponent } from '../templates/order-items-resolution-cell-template/order-items-resolution-cell-template.component';
import { TotalCostCellTemplateComponent } from '../templates/total-cost-cell-template.component';
import { ComponentNameCellTemplateComponent } from '../templates/component-name-cell-template.component';

@Injectable()
export class OrderItemsGridColumnDefinitions {
  private readonly translationBaseSelector = 'orders.orderItems';

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

  get id() {
    return createColumnOptions({
      dataField: 'id',
      name: 'id',
      visible: false,
      showInColumnChooser: false,
    });
  }

  get componentName() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.itemDescription`),
      dataField: 'componentName',
      name: 'componentName',
      customCellTemplate: {
        templateName: 'componentNameCellTemplate',
        component: ComponentNameCellTemplateComponent,
      },
    });
  }

  get size() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.size`),
      dataField: 'size',
      name: 'size',
    });
  }

  get unitPrice() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.unitPrice`),
      dataField: 'requestPricing.unitPrice',
      alignment: 'right',
      name: 'unitPrice',
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
      customCellTemplate: {
        templateName: 'orderItemsNotificationCellTemplate',
        component: OrderItemsCellTemplateComponent,
      },
    });
  }

  get uomQuantity() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.uom`),
      dataField: 'requestPricing.uomQuantity',
      alignment: 'right',
      name: 'uomQuantity',
      customCellTemplate: {
        templateName: 'orderItemsNotificationCellTemplate',
        component: OrderItemsCellTemplateComponent,
      },
    });
  }

  get totalPrice() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.price`),
      dataField: 'requestPricing.totalPrice',
      alignment: 'right',
      name: 'totalPrice',
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
      customCellTemplate: {
        templateName: 'totalCostCellTemplate',
        component: TotalCostCellTemplateComponent,
      },
    });
  }

  get costCode() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.costCode`),
      dataField: 'costCode',
      name: 'costCode',
      allowEditing: true,
      editorOptions: { format: '#0', step: 0, showClearButton: true },
      customCellTemplate: {
        templateName: 'orderItemsNotificationCellTemplate',
        component: OrderItemsCellTemplateComponent,
      },
      minWidth: 80,
    });
  }

  get supplierPrice() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.supplierPrice`),
      dataField: 'responsePricing.totalPrice',
      alignment: 'right',
      name: 'supplierPrice',
      visible: false,
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
      customCellTemplate: {
        templateName: 'orderItemsNotificationCellTemplate',
        component: OrderItemsCellTemplateComponent,
      },
    });
  }

  get quantity() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.quantity`),
      dataField: 'requestPricing.quantity',
      alignment: 'right',
      name: 'quantity',
      dataType: 'number',
      customCellTemplate: {
        templateName: 'orderItemsNotificationCellTemplate',
        component: OrderItemsCellTemplateComponent,
      },
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
      allowEditing: true,
      editorOptions: { format: '#0.00', step: 0, showClearButton: true },
      validationRules: [
        createRequiredRule({
          type: 'required',
          message: this.translocoService.translate(`${this.translationBaseSelector}.quantityRangeWarning`),
        }),
        createRangeRule({
          min: 0.01,
          message: this.translocoService.translate(`${this.translationBaseSelector}.quantityRangeWarning`),
        }),
      ],
      allowFiltering: true,
      minWidth: 80,
    });
  }

  get supplierQuantity() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.supplierQuantity`),
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
      customCellTemplate: {
        templateName: 'orderItemsNotificationCellTemplate',
        component: OrderItemsCellTemplateComponent,
      },
      dataField: 'responsePricing.quantity',
      alignment: 'right',
      name: 'supplierQuantity',
      visible: false,
      minWidth: 80,
    });
  }

  get resolution() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.resolution`),
      customCellTemplate: {
        templateName: 'orderItemsResolutionCellTemplate',
        component: OrderItemsResolutionCellTemplateComponent,
      },
      dataField: 'resolution',
      name: 'resolution',
      visible: false,
    });
  }

  localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
}

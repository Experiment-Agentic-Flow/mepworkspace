import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { ComponentNameCellTemplateComponent } from '../../order-items/templates/component-name-cell-template.component';
import { OrderItemsCellTemplateComponent } from '../../order-items/templates/order-items-cell-template.component';
import { TotalCostCellTemplateComponent } from '../../order-items/templates/total-cost-cell-template.component';

@Injectable()
export class OrderItemsCardGridColumnDefinitions {
  private readonly translationBaseSelector = 'orders.orderItems';

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

  get manufacturerName() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.manufacturerName`),
      dataField: 'manufacturerName',
      name: 'manufacturerName',
    });
  }

  get partNumber() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.partNumber`),
      dataField: 'partNumber',
      name: 'partNumber',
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
      minWidth: 80,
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

  localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
}

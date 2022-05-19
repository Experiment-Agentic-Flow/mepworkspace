import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class OrderItemsGridColumnDefinitions {
  private readonly translationBaseSelector = 'procurementProjects.projectDetails.orderItems';

  constructor(private translocoService: TranslocoService) {}

  itemDescription = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.itemDescription`),
    dataField: 'itemDescription',
    name: 'itemDescription',
  });

  itemSize = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.size`),
    dataField: 'itemSize',
    name: 'itemSize',
  });

  itemPrice = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.price`),
    dataField: 'itemPrice',
    name: 'itemPrice',
  });

  itemQty = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.quantity`),
    dataField: 'itemQty',
    alignment: 'right',
    name: 'itemQty',
    dataType: 'number',
  });
}

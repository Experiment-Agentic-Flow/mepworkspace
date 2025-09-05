import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderItemsCardGridColumnDefinitions } from './order-items-card-grid-column-definition';
import { TranslocoLocaleService } from "@jsverse/transloco-locale";

@Injectable()
export class OrderItemsCardGridConfig {
  constructor(public columnDefinitions: OrderItemsCardGridColumnDefinitions,
              private translocoLocaleService: TranslocoLocaleService,) {
  }

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
      summary: this.setupGridOptionsSummary(),
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.manufacturerName,
      this.columnDefinitions.partNumber,
      this.columnDefinitions.componentName,
      this.columnDefinitions.size,
      this.columnDefinitions.costCode,
      this.columnDefinitions.quantity,
      this.columnDefinitions.uomQuantity,
      this.columnDefinitions.unitPrice,
      this.columnDefinitions.totalPrice,
    ];
  }

  private setupGridOptionsSummary() {
    return {
      totalItems: [
        {
          alignment: 'right' as any,
          cssClass: 'column-total-items totalPrice-field-count',
          column: this.columnDefinitions.totalPrice.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.translocoLocaleService.localizeNumber(e.value, 'decimal'),
        },
      ],
    };
  }
}

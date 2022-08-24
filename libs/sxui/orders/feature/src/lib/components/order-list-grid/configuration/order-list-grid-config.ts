import { Injectable } from "@angular/core";
import { OrderListGridColumnDefinition } from './order-list-grid-column-definition';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class OrderListGridConfig {
  constructor(private columnDefinitions: OrderListGridColumnDefinition) { }

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns()
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.po,
      this.columnDefinitions.supplier,
      this.columnDefinitions.projectName,
      this.columnDefinitions.bomName,
      this.columnDefinitions.needByDate,
      this.columnDefinitions.lastModified,
      this.columnDefinitions.totalOrderAmount,
      this.columnDefinitions.totalOfItems,
      this.columnDefinitions.status
    ];
  }
}

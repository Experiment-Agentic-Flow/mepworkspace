import { Injectable } from '@angular/core';
import { GridColumn } from '../../models/grid-column';
import { GridConfig } from '../../models/grid-config';
import { ColumnDefinition } from '../column-definition';

@Injectable({
  providedIn: 'root'
})
export class NorthAmericaElectricalProviderConfig {
  gridConfig: GridConfig;

  constructor(private gridDefinition: ColumnDefinition) {
    this.gridConfig = {
      columnDefinitions: this.getGridColumns()
    };
  }

  private getGridColumns() {
    return <GridColumn[]>[
      this.gridDefinition.catalogNumber,
      this.gridDefinition.itemName,
      this.gridDefinition.sizeId,
      this.gridDefinition.quantity,
      this.gridDefinition.unitPrice,
      this.gridDefinition.discountMultiplier,
      this.gridDefinition.netPrice,
      this.gridDefinition.unitLabor,
      this.gridDefinition.pricePerUnit,
      this.gridDefinition.priceTotal,
      this.gridDefinition.laborTotal
    ];
  }
}

import { Injectable } from '@angular/core';
import { GridColumn, GridConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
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
      this.gridDefinition.itemDescription,
      this.gridDefinition.size,
      this.gridDefinition.quantity,
      this.gridDefinition.unitPrice,
      this.gridDefinition.discountMultiplier,
      this.gridDefinition.netPrice,
      this.gridDefinition.labor,
      this.gridDefinition.priceLaborUnitDisplayValue,
      this.gridDefinition.priceTotal,
      this.gridDefinition.laborTotal
    ];
  }
}

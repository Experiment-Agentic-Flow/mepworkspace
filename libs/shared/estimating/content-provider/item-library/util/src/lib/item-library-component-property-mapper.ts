import { Injectable } from '@angular/core';
import { Component } from '@hcworkspace/data-models/estimate-models';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

@Injectable({ providedIn: 'root' })
export class ItemLibraryComponentPropertyMapper {
  constructor() {}

  mapLibraryItemToComponent(itemLibraryItem: ContentListItem, laborUnitValue: number): Component | null {
    if (!itemLibraryItem) return null;

    const component = {
      catalogNumber: itemLibraryItem.itemProps.catalogNumber,
      description: itemLibraryItem.description,
      itemId: itemLibraryItem.id,
      itemType: itemLibraryItem.itemProps.itemType,
      labor: {
        laborHours: laborUnitValue,
        laborQuantity: itemLibraryItem.itemProps.laborQuantity,
      },
      manufacturerName: itemLibraryItem.itemProps.manufacturer,
      material: itemLibraryItem.itemProps.material,
      measureType: itemLibraryItem.itemProps.measureType,
      pricing: {
        unitPrice: itemLibraryItem.itemProps.unitPrice,
        priceQuantity: itemLibraryItem.itemProps.priceQuantity,
      },
      size: itemLibraryItem.itemProps.size,
      upc: itemLibraryItem.itemProps?.upc,
      tsi: itemLibraryItem.itemProps?.tsi,

      // Unsupported attributes
      color: undefined,
      finish: undefined,
      installationType: undefined,
    };

    return component;
  }
}

import { Injectable } from '@angular/core';
import { Component } from '@hcworkspace/data-models/estimate-models';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

@Injectable({ providedIn: 'root' })
export class ComponentPropertyMapper {
  constructor() {}

  mapLibraryItemToComponent(itemLibraryItem: ContentListItem, laborHours:any): Component | null {
    if(!itemLibraryItem) return null;

    const component = {
      catalogNumber: itemLibraryItem.itemProps.catalogNumber,
      description: itemLibraryItem.description,
      itemId: itemLibraryItem.id,
      itemType: itemLibraryItem.itemProps.itemType,
      labor: {

        /// aici mai trebuie modificat 
        laborHours: laborHours,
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
    };

    return component;
  }
}

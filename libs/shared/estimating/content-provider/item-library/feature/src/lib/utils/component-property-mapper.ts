import { Injectable } from '@angular/core';
import { Component, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

@Injectable({ providedIn: 'root' })
export class ComponentPropertyMapper {
  constructor() {}

  mapLibraryItemToComponent(itemLibraryItem: ContentListItem): Component | null {
    if(!itemLibraryItem) return null;

    const component = {
      catalogNumber: itemLibraryItem.itemProps.catalogNumber,
      description: itemLibraryItem.description,
      itemId: itemLibraryItem.id,
      itemType: itemLibraryItem.itemProps.itemType,
      labor: {
        laborHours: itemLibraryItem.itemProps.labor || 0,
        laborQuantity: itemLibraryItem.itemProps.laborQuantity,
      },
      manufacturerName: itemLibraryItem.itemProps.manufacturer,
      material: itemLibraryItem.itemProps.material,
      measureType: itemLibraryItem.itemProps.quantityIs?.toString() === '0' ? ItemMeasureType.Count : ItemMeasureType.Length,
      pricing: {
        unitPrice: itemLibraryItem.itemProps.price,
        priceQuantity: itemLibraryItem.itemProps.priceQuantity,
      },
      size: itemLibraryItem.itemProps.sizeString,
    };

    return component;
  }
}

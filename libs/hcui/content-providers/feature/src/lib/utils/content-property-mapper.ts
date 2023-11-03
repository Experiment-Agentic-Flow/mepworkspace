import { Injectable } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';

@Injectable({ providedIn: 'root' })
export class ContentPropertyMapper {
  constructor() {}

  mapComponentProperties(discoveryItem: DiscoveryItem) {
    return {
      catalogNumber: discoveryItem.catalogNumber,
      itemType: discoveryItem.itemType,
      labor: {
        laborHours: discoveryItem.laborHours,
        uomQuantity: discoveryItem.laborQuantity,
      },
      manufacturerName: discoveryItem.manufacturerName,
      measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
      pricing: {
        unitPrice: discoveryItem.unitPrice,
        uomQuantity: discoveryItem.priceQuantity,
      },
      size: discoveryItem.size,
    };
  }
}
import { Injectable } from '@angular/core';
import { Component, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';

@Injectable({ providedIn: 'root' })
export class ComponentPropertyMapper {
  constructor() {}

  mapDiscoveryItemToComponent(discoveryItem: DiscoveryItem): Component | null {
    if(!discoveryItem) return null;

    return {
      catalogNumber: discoveryItem.catalogNumber,
      description: discoveryItem.itemDescription,
      itemId: discoveryItem.id,
      itemType: discoveryItem.itemType,
      labor: {
        laborHours: discoveryItem.laborHours,
        laborQuantity: discoveryItem.laborQuantity,
      },
      manufacturerName: discoveryItem.manufacturerName,
      measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
      pricing: {
        unitPrice: discoveryItem.unitPrice,
        priceQuantity: discoveryItem.priceQuantity,
      },
      size: discoveryItem.size,
      material: discoveryItem.material,
      color: discoveryItem.color,
      finish: discoveryItem.finish,
      installationType: discoveryItem.installationType
    };
  }
 }

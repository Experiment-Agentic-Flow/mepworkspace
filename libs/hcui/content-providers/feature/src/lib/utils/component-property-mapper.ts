import { Injectable } from '@angular/core';
import { Component, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchResultsViewModel } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { LaborValues } from '@hcworkspace/shared/content/provider/model';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: 'root' })
export class ComponentPropertyMapper {
  constructor() { }

  mapDiscoveryItemToComponent(discoveryItem: DiscoveryItem): Component | null {
    if (!discoveryItem) return null;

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
    };
  }

  mapLibraryItemToComponent(itemLibraryItem: ItemLibrarySearchResultsViewModel): Component | null {
    if (!itemLibraryItem) return null;

    const component = {
      catalogNumber: itemLibraryItem.catalogNumber,
      description: itemLibraryItem.description,
      itemId: itemLibraryItem.id,
      itemType: itemLibraryItem.itemType,
      labor: {
        laborHours: itemLibraryItem.labor || 0,
        laborQuantity: itemLibraryItem.laborQuantity,
      },
      manufacturerName: itemLibraryItem.manufacturer,
      material: itemLibraryItem.material,
      measureType: itemLibraryItem.quantityIs?.toString() === '0' ? ItemMeasureType.Count : ItemMeasureType.Length,
      pricing: {
        unitPrice: itemLibraryItem.price,
        priceQuantity: itemLibraryItem.priceQuantity,
      },
      size: itemLibraryItem.sizeString,
    };

    return component;
  }

  getlaborHoursFromLaborValue(
    defaultLaborHours: number,
    laborValues: LaborValues,
    laborUnits: LaborUnits
  ) {
    let laborHours = defaultLaborHours;

    if (laborUnits && laborValues && Object.values(laborValues).length) {

      switch (laborUnits) {
        case LaborUnits.Labor2:
          laborHours = laborValues["labor2Hours"] ?? 0;
          break;
        case LaborUnits.Labor3:
          laborHours = laborValues["labor3Hours"] ?? 0;
          break;
        case LaborUnits.TrimbleLabor:
          laborHours = laborValues["laborHours"] ?? 0;
          break;
        default:
          laborHours = laborValues[laborUnits] ?? 0;
          break;
      }
    }

    return laborHours;
  }

}

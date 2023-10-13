import { Injectable } from '@angular/core';
import { Catalog, ContentItem } from '@hcworkspace/data-models/estimate-models';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Guid } from "guid-typescript";

@Injectable({
  providedIn: 'root',
})
export class AssemblyMapperService {
  mapContentItemToAssembly = (assemblyContent: ContentItem) => {
    const assembly: Assembly = {
      assemblyType: assemblyContent.assemblyType,
      catalog: assemblyContent.catalog,
      description: assemblyContent.itemDescription,
      itemId: assemblyContent.itemId,
      items: assemblyContent.children?.map(this.mapContentItemToAssemblyItem) || [],
      measureType: assemblyContent.measureType,
    };

    return assembly;
  };

  mapContentItemToAssemblyItem = (assemblyItemContent: ContentItem) => {
    const item: AssemblyItem = {
      estimateLineItemId: '',
      assemblyItemId: Guid.create().toString(),
      catalog: assemblyItemContent.catalog,
      catalogNumber: assemblyItemContent.catalogNumber,
      frequency: assemblyItemContent.assemblyItemFrequency,
      itemDescription: assemblyItemContent.itemDescription,
      itemId: assemblyItemContent.itemId,
      itemType: assemblyItemContent.itemType,
      laborHours: assemblyItemContent.laborHours,
      laborQuantity: assemblyItemContent.laborQuantity,
      manufacturer: assemblyItemContent.manufacturerName,
      material: assemblyItemContent.materialName,
      measureType: assemblyItemContent.measureType,
      priceQuantity: assemblyItemContent.priceQuantity,
      quantity: assemblyItemContent.quantity,
      size: assemblyItemContent.size,
      totalQuantity: 0,
      unitPrice: assemblyItemContent.unitPrice
    };

    return item;
  };

  mapLineItemToAssemblyItem = (lineItem: Partial<EstimateLineItem>) => {
    // when choosing a custom item from the custom item tab, you get an array of ids for the possibly multiple
    // custom items that get grouped in that view.  So if we get an array, take the first element as the id
    let estimateLineItemId = (Array.isArray(lineItem.id) ? lineItem.id[0] : lineItem.id) ?? '';

    const assemblyItem: AssemblyItem = {
      estimateLineItemId: estimateLineItemId,
      assemblyItemId: Guid.create().toString(),
      catalog: lineItem.catalog,
      frequency: 0,
      itemDescription: lineItem.itemDescription,
      itemId: lineItem.itemId,
      itemType: lineItem.itemType,
      laborHours: lineItem.labor,
      laborQuantity: lineItem.laborQuantity,
      manufacturer: lineItem.manufacturer,
      material: lineItem.material,
      measureType: lineItem.measureType,
      priceQuantity: lineItem.priceQuantity,
      quantity: 0,
      size: lineItem.sizeString,
      totalQuantity: 0,
      unitPrice: lineItem.unitPrice,
    };

    return assemblyItem;
  };

  mapAssemblyItemToLineItem = (assemblyItem: AssemblyItem) => {
    const lineItem: Partial<EstimateLineItem> = {
      id: assemblyItem.estimateLineItemId,
      assemblyItemFrequency: assemblyItem.frequency,
      assemblyItemQuantity: assemblyItem.quantity,
      catalog: assemblyItem.catalog as Catalog,
      catalogNumber: assemblyItem.catalogNumber,
      itemDescription: assemblyItem.itemDescription,
      itemId: assemblyItem.itemId,
      itemType: assemblyItem.itemType,
      labor: assemblyItem.laborHours,
      laborQuantity: assemblyItem.laborQuantity,
      manufacturer: assemblyItem.manufacturer,
      material: assemblyItem.material,
      measureType: assemblyItem.measureType,
      priceQuantity: assemblyItem.priceQuantity,
      quantity: assemblyItem.totalQuantity,
      sizeString: assemblyItem.size,
      unitPrice: assemblyItem.unitPrice,
    };

    return lineItem
  };
}

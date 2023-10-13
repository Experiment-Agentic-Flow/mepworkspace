import { Injectable } from '@angular/core';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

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
      id: undefined, //doesn't have an id yet until it is taken off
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
    const assemblyItem: AssemblyItem = {
      id: lineItem.id,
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


  mapEstimateLineItemToAssembly(item: EstimateLineItem, content: EstimateLineItem[]): Assembly {
    return {
      assemblyType: item.assemblyType,
      catalog: item.catalog,
      description: item.itemDescription,
      itemId: item.itemId,
      items: this.mapEstimateLineItemsToAssemblyContentItems(content, item.assemblyCount, item.assemblyLength),
      measureType: item.measureType,
    }
  }
  
  private mapEstimateLineItemToAssemblyItem(item: EstimateLineItem, assemblyCount: number, assemblyLength: number): AssemblyItem {
    let totalQuantity = 0;

    if (! item.assemblyItemFrequency) {
      // fix up old items
      let factor = 0;
      let assemblyQuantity = 0;
      totalQuantity = 0;
      if (item.measureType === ItemMeasureType.Count) {
        factor = item.quantity / assemblyCount;
        assemblyQuantity = assemblyCount;
      } else if (item.measureType === ItemMeasureType.Length) {
        factor = item.quantity / assemblyLength;
        assemblyQuantity = assemblyLength;
      }

      if (factor && assemblyQuantity) {
        item.assemblyItemFrequency = 1;
        item.quantity = factor;
        totalQuantity = assemblyQuantity * factor;
      }
    }

    return {
      id: item.id,
      catalog: item.catalog,
      catalogNumber: item.catalogNumber,
      frequency: item.assemblyItemFrequency ? item.assemblyItemFrequency : 1, //TODO: howOften
      frequencyManuallyChanged: false, //???
      itemDescription: item.itemDescription,
      itemId: item.itemId,
      itemType: item.itemType,
      laborHours: item.laborTotal,
      laborQuantity: item.laborQuantity,
      manufacturer: item.manufacturer,
      material: item.material,
      measureType: item.measureType,
      priceQuantity: item.priceQuantity,
      quantity: item.quantity, //TODO: howMany
      quantityManuallyChanged: false, //???
      size: item.sizeString,
      totalQuantity: totalQuantity ? totalQuantity : 0, //??? Gets calculated
      unitPrice: item.unitPrice,
    }
  }

  private mapEstimateLineItemsToAssemblyContentItems(content: EstimateLineItem[], assemblyCount: number, assemblyLength: number): AssemblyItem[] {
    const assemblyItems: AssemblyItem[] = content.map((item) => {
      return this.mapEstimateLineItemToAssemblyItem(item, assemblyCount, assemblyLength);
    });
  
    return assemblyItems;
  }

}

import { Injectable } from '@angular/core';
import { CalculationBaseType, Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Guid } from "guid-typescript";

@Injectable({
  providedIn: 'root',
})
export class AssemblyMapperService {
  mapContentItemToAssembly = (assemblyContent: ContentItem) => {
    const assembly: Assembly = {
      id: undefined, //doesn't have an id yet until it is taken off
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
      calculationBaseType: assemblyItemContent.assemblyItemCalculationBaseType,
      frequency: assemblyItemContent.assemblyItemFrequency,
      itemDescription: assemblyItemContent.itemDescription,
      itemId: assemblyItemContent.itemId,
      itemType: assemblyItemContent.itemType,
      laborHours: assemblyItemContent.laborHours,
      laborQuantity: assemblyItemContent.laborQuantity,
      laborValues: assemblyItemContent.laborValues,
      manufacturer: assemblyItemContent.manufacturerName,
      material: assemblyItemContent.materialName,
      measureType: assemblyItemContent.measureType,
      priceQuantity: assemblyItemContent.priceQuantity,
      quantity: assemblyItemContent.quantity,
      size: assemblyItemContent.size,
      totalQuantity: 0,
      unitPrice: assemblyItemContent.unitPrice,
    };

    return item;
  };

  mapLineItemToAssemblyItem = (lineItem: Partial<EstimateLineItem>): AssemblyItem => {
    // when choosing a custom item from the custom item tab, you get an array of ids for the possibly multiple
    // custom items that get grouped in that view.  So if we get an array, take the first element as the id
    let estimateLineItemId = Array.isArray(lineItem.id) ? lineItem.id[0] : lineItem.id;

    const assemblyItem: AssemblyItem = {
      estimateLineItemId: estimateLineItemId,
      assemblyItemId: Guid.create().toString(),
      catalog: lineItem.catalog,
      calculationBaseType: lineItem.assemblyProperties?.calculationBaseType,
      frequency: lineItem.assemblyProperties?.itemFrequency,
      itemDescription: lineItem.itemDescription,
      itemId: lineItem.itemId,
      itemType: lineItem.itemType,
      laborHours: lineItem.labor,
      laborQuantity: lineItem.laborQuantity,
      laborValues: lineItem.laborValues,
      manufacturer: lineItem.manufacturer,
      material: lineItem.material,
      measureType: lineItem.measureType,
      priceQuantity: lineItem.priceQuantity,
      quantity: lineItem.assemblyProperties?.itemQuantity,
      size: lineItem.sizeString,
      totalQuantity: lineItem.quantity,
      unitPrice: lineItem.unitPrice,
    };

    return assemblyItem;
  };

  mapAssemblyItemToLineItem = (assemblyItem: AssemblyItem): Partial<EstimateLineItem> => {
    const lineItem: Partial<EstimateLineItem> = {
      id: assemblyItem.assemblyItemId,
      assemblyProperties: {
        itemFrequency: assemblyItem.frequency,
        itemQuantity: assemblyItem.quantity,
        calculationBaseType: assemblyItem.calculationBaseType,
      },
      catalog: assemblyItem.catalog as Catalog,
      catalogNumber: assemblyItem.catalogNumber,
      itemDescription: assemblyItem.itemDescription,
      itemId: assemblyItem.itemId,
      itemType: assemblyItem.itemType,
      labor: assemblyItem.laborHours,
      laborValues: assemblyItem.laborValues,
      laborQuantity: assemblyItem.laborQuantity,
      manufacturer: assemblyItem.manufacturer,
      material: assemblyItem.material,
      measureType: assemblyItem.measureType,
      priceQuantity: assemblyItem.priceQuantity,
      quantity: assemblyItem.totalQuantity,
      sizeString: assemblyItem.size,
      unitPrice: assemblyItem.unitPrice,
    };

    return lineItem;
  };


  mapEstimateLineItemToAssembly(item: Partial<EstimateLineItem>, content: EstimateLineItem[]): Assembly {
    return {
      id: item.id,
      assemblyType: item.assemblyType,
      catalog: item.catalog,
      description: item.itemDescription,
      itemId: item.itemId,
      items: this.mapEstimateLineItemsToAssemblyContentItems(content, item.assemblyCount, item.assemblyLength),
      measureType: item.measureType,
      length: item.assemblyLength,
      count: item.assemblyCount,
      annotationGroupId: item.annotationGroupId,
      estimateLineItemId: item.id,
    } as Assembly;
  }
  
  private mapEstimateLineItemToAssemblyItem(item: EstimateLineItem, assemblyCount: number, assemblyLength: number): AssemblyItem {
    return {
      assemblyItemId: item.id ?? Guid.create().toString(),
      catalog: item.catalog,
      catalogNumber: item.catalogNumber,
      calculationBaseType: item.assemblyProperties?.calculationBaseType,  //calculation base
      frequency: item.assemblyProperties?.itemFrequency, //howOften
      frequencyManuallyChanged: false, 
      itemDescription: item.itemDescription,
      itemId: item.itemId,
      itemType: item.itemType,
      laborHours: item.labor, //labor hours per labor quantity, not labor total hours
      laborQuantity: item.laborQuantity,
      laborValues: item.laborValues,
      manufacturer: item.manufacturer,
      material: item.material,
      measureType: item.measureType,
      priceQuantity: item.priceQuantity,
      quantity: item.assemblyProperties?.itemQuantity, //howMany
      quantityManuallyChanged: false,
      size: item.sizeString,
      totalQuantity: item.quantity,
      unitPrice: item.unitPrice, //unit price per price quantity.
    } as AssemblyItem;
  }

  private mapEstimateLineItemsToAssemblyContentItems(content: EstimateLineItem[], assemblyCount: number, assemblyLength: number): AssemblyItem[] {
    const assemblyItems: AssemblyItem[] = content.map((item) => {
      return this.mapEstimateLineItemToAssemblyItem(item, assemblyCount, assemblyLength);
    });
  
    return assemblyItems;
  }

}

import { Injectable } from '@angular/core';
import { ComponentDefinition, NewAssemblyComponent } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemMapper {
  /**
   * Maps an EstimateLineItem to a NewAssemblyComponent
   * @param lineItem The source EstimateLineItem to map
   * @returns The mapped NewAssemblyComponent
   */
  mapEstimateLineItemToNewAssemblyComponent(lineItem: EstimateLineItem): NewAssemblyComponent {
    return {
      // Component base properties
      catalog: lineItem.catalog,
      catalogNumber: lineItem.catalogNumber,
      color: lineItem.componentProperties?.color,
      discountMultiplier: lineItem.discountMultiplier,
      finish: lineItem.componentProperties?.finish,
      installationType: lineItem.componentProperties?.installationType,
      itemDescription: lineItem.itemDescription,
      itemId: lineItem.itemId,
      itemType: lineItem.itemType,
      labor: lineItem.labor,
      laborOrigin: lineItem.laborOrigin,
      laborQuantity: lineItem.laborQuantity,
      laborType: lineItem.laborType,
      laborValues: lineItem.laborValues,
      manufacturer: lineItem.manufacturer,
      material: lineItem.componentProperties?.material,
      measureType: lineItem.measureType,
      netPrice: lineItem.netPrice,
      origin: lineItem.origin,
      priceOrigin: lineItem.priceOrigin,
      priceQuantity: lineItem.priceQuantity,
      sizes: lineItem.sizes,
      sizeString: lineItem.sizeString,
      unitPrice: lineItem.unitPrice,
      upc: lineItem.componentProperties?.upc,
      tsi: lineItem.componentProperties?.tsi,

      // Assembly-specific properties
      calculationBaseType: lineItem.assemblyProperties?.calculationBase,
      itemFrequency: lineItem.assemblyProperties?.itemFrequency ?? 0,
      itemQuantity: lineItem.assemblyProperties?.itemQuantity ?? 0,
    };
  }

  mapEstimateLineItemToComponentDefinition(lineItem: EstimateLineItem): ComponentDefinition {
    return {
      // Component base properties
      catalog: lineItem.catalog,
      catalogNumber: lineItem.catalogNumber,
      color: lineItem.componentProperties?.color,
      discountMultiplier: lineItem.discountMultiplier,
      finish: lineItem.componentProperties?.finish,
      installationType: lineItem.componentProperties?.installationType,
      itemDescription: lineItem.itemDescription,
      itemId: lineItem.itemId,
      itemType: lineItem.itemType,
      labor: lineItem.labor,
      laborOrigin: lineItem.laborOrigin,
      laborQuantity: lineItem.laborQuantity,
      laborType: lineItem.laborType,
      laborValues: lineItem.laborValues,
      manufacturer: lineItem.manufacturer,
      material: lineItem.componentProperties?.material,
      measureType: lineItem.measureType,
      netPrice: lineItem.netPrice,
      origin: lineItem.origin,
      priceOrigin: lineItem.priceOrigin,
      priceQuantity: lineItem.priceQuantity,
      sizes: lineItem.sizes,
      sizeString: lineItem.sizeString,
      unitPrice: lineItem.unitPrice,
      upc: lineItem.componentProperties?.upc,
      tsi: lineItem.componentProperties?.tsi,
    };
  }
}

import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ReplaceAssemblyComponent } from '@hcworkspace/takeoff/estimate/model';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemMapper {
  /**
   * Maps an EstimateLineItem to a ReplaceAssemblyComponent
   * @param lineItem The source EstimateLineItem to map
   * @returns The mapped ReplaceAssemblyComponent
   */
  mapEstimateLineItemToReplaceAssemblyComponent(lineItem: EstimateLineItem): ReplaceAssemblyComponent {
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
      material: lineItem.material,
      measureType: lineItem.measureType,
      netPrice: lineItem.netPrice,
      origin: lineItem.origin,
      priceOrigin: lineItem.priceOrigin,
      priceQuantity: lineItem.priceQuantity,
      sizes: lineItem.sizes,
      sizeString: lineItem.sizeString,
      unitPrice: lineItem.unitPrice,
      upc: lineItem.componentProperties?.upc,

      // Assembly-specific properties
      calculationBaseType: lineItem.assemblyProperties?.calculationBase,
      itemFrequency: lineItem.assemblyProperties?.itemFrequency ?? 0,
      itemQuantity: lineItem.assemblyProperties?.itemQuantity ?? 0,
    };
  }
}

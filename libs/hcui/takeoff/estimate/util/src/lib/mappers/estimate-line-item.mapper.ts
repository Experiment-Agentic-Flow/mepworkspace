import { Injectable } from '@angular/core';
import { NewAssemblyComponent } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ComponentDefinition, EstimateLineItem, CreateLineItemRequest } from '@hcworkspace/takeoff/estimate/model';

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
      discountMultiplier: lineItem.discountMultiplier,
      itemDescription: lineItem.itemDescription,
      itemId: lineItem.itemId,
      itemType: lineItem.itemType,
      labor: lineItem.labor,
      laborOrigin: lineItem.laborOrigin,
      laborQuantity: lineItem.laborQuantity,
      laborType: lineItem.laborType,
      laborValues: lineItem.laborValues,
      manufacturer: lineItem.manufacturer,
      measureType: lineItem.measureType,
      netPrice: lineItem.netPrice,
      origin: lineItem.origin,
      priceOrigin: lineItem.priceOrigin,
      priceQuantity: lineItem.priceQuantity,
      sizes: lineItem.sizes,
      sizeString: lineItem.sizeString,
      unitPrice: lineItem.unitPrice,
      color: lineItem.componentProperties?.color,
      finish: lineItem.componentProperties?.finish,
      installationType: lineItem.componentProperties?.installationType,
      material: lineItem.componentProperties?.material,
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
      discountMultiplier: lineItem.discountMultiplier,
      itemDescription: lineItem.itemDescription,
      itemId: lineItem.itemId,
      itemType: lineItem.itemType,
      labor: lineItem.labor,
      laborOrigin: lineItem.laborOrigin,
      laborQuantity: lineItem.laborQuantity,
      laborType: lineItem.laborType,
      laborValues: lineItem.laborValues,
      manufacturer: lineItem.manufacturer,
      measureType: lineItem.measureType,
      netPrice: lineItem.netPrice,
      origin: lineItem.origin,
      priceOrigin: lineItem.priceOrigin,
      priceQuantity: lineItem.priceQuantity,
      sizes: lineItem.sizes,
      sizeString: lineItem.sizeString,
      unitPrice: lineItem.unitPrice,
      color: lineItem.componentProperties?.color,
      finish: lineItem.componentProperties?.finish,
      installationType: lineItem.componentProperties?.installationType,
      material: lineItem.componentProperties?.material,
      upc: lineItem.componentProperties?.upc,
      tsi: lineItem.componentProperties?.tsi,
    };
  }

  /**
   * Maps an EstimateLineItem to a CreateLineItemRequest
   * @param lineItem The source EstimateLineItem to map
   * @returns The mapped CreateLineItemRequest
   */
  mapEstimateLineItemToCreateLineItemRequest(lineItem: EstimateLineItem): CreateLineItemRequest {
    return {
      // Component base properties
      catalog: lineItem.catalog,
      catalogNumber: lineItem.catalogNumber,
      discountMultiplier: lineItem.discountMultiplier,
      itemDescription: lineItem.itemDescription,
      itemId: lineItem.itemId,
      itemType: lineItem.itemType,
      labor: lineItem.labor,
      laborOrigin: lineItem.laborOrigin,
      laborQuantity: lineItem.laborQuantity,
      laborType: lineItem.laborType,
      laborValues: lineItem.laborValues,
      manufacturer: lineItem.manufacturer,
      measureType: lineItem.measureType,
      netPrice: lineItem.netPrice,
      origin: lineItem.origin,
      priceOrigin: lineItem.priceOrigin,
      priceQuantity: lineItem.priceQuantity,
      sizes: lineItem.sizes,
      sizeString: lineItem.sizeString,
      unitPrice: lineItem.unitPrice,
      color: lineItem.componentProperties?.color,
      finish: lineItem.componentProperties?.finish,
      installationType: lineItem.componentProperties?.installationType,
      material: lineItem.componentProperties?.material,
      upc: lineItem.componentProperties?.upc,
      tsi: lineItem.componentProperties?.tsi,
      // Create line item context base properties
      annotationGroupId: lineItem.annotationGroupId,
      annotationId: lineItem.annotationId,
      drawingId: lineItem.drawingId,
      estimateId: lineItem.estimateId,
      id: lineItem.id,
      isAutomaticFitting: lineItem.isAutomaticFitting,
      quantity: lineItem.quantity,
      wbsMetadata: lineItem.wbsMetadata,
      workBreakdown1: lineItem.workBreakdown1,
      workBreakdown2: lineItem.workBreakdown2,
      workBreakdown3: lineItem.workBreakdown3,
      workBreakdown4: lineItem.workBreakdown4,
      workBreakdown5: lineItem.workBreakdown5,
      workBreakdown6: lineItem.workBreakdown6,
    };
  }
}
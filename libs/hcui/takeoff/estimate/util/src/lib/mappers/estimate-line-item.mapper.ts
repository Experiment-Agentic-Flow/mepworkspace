import { Injectable } from '@angular/core';
import { NewAssemblyComponent } from '@hcworkspace/hcui/takeoff/assemblies/model';
import {
  ComponentDefinition,
  CreateComponentLineItemRequest,
  EstimateLineItem,
  NewAssemblyHeader,
} from '@hcworkspace/takeoff/estimate/model';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemMapper {
  /**
   * Maps an EstimateLineItem to a NewAssemblyComponent
   * @param lineItem The source EstimateLineItem to map
   * @returns The mapped NewAssemblyComponent
   */
  mapToNewAssemblyComponent(lineItem: EstimateLineItem): NewAssemblyComponent {
    return {
      // Component base properties
      ...this.mapToComponentDefinition(lineItem),
      // Assembly-specific properties
      calculationBaseType: lineItem.assemblyProperties?.calculationBase,
      itemFrequency: lineItem.assemblyProperties?.itemFrequency ?? 0,
      itemQuantity: lineItem.assemblyProperties?.itemQuantity ?? 0,
      id: lineItem.id,
    };
  }

  mapToNewAssemblyHeader(lineItem: EstimateLineItem): NewAssemblyHeader {
    return {
      annotationGroupId: lineItem.annotationGroupId,
      assemblyCategory: lineItem.assemblyCategory,
      assemblyType: lineItem.assemblyType,
      assemblyCount: lineItem.assemblyCount ?? 0,
      assemblyLength: lineItem.assemblyLength ?? 0,
      catalog: lineItem.catalog,
      description: lineItem.itemDescription,
      drawingId: lineItem.drawingId,
      id: lineItem.id,
      itemId: lineItem.itemId,
      workBreakdown1: lineItem.workBreakdown1,
      workBreakdown2: lineItem.workBreakdown2,
      workBreakdown3: lineItem.workBreakdown3,
      workBreakdown4: lineItem.workBreakdown4,
      workBreakdown5: lineItem.workBreakdown5,
      workBreakdown6: lineItem.workBreakdown6,
      wbsMetadata: lineItem.wbsMetadata,
    };
  }

  mapToComponentDefinition(lineItem: EstimateLineItem): ComponentDefinition {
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
   * Maps an EstimateLineItem to a CreateComponentLineItemRequest
   * @param lineItem The source EstimateLineItem to map
   * @returns The mapped CreateComponentLineItemRequest
   */
  mapToCreateComponentLineItemRequest(lineItem: EstimateLineItem): CreateComponentLineItemRequest {
    return {
      // Component base properties
      ...this.mapToComponentDefinition(lineItem),
      // Create component line item context base properties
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

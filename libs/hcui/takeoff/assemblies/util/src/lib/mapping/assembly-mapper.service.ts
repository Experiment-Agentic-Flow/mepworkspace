import { Injectable } from '@angular/core';
import { AssemblyCategory, CalculationBaseType, Catalog, ContentItem } from '@hcworkspace/data-models/estimate-models';
import {
  Assembly,
  AssemblyComponentDefinition,
  AssemblyDefinition,
  AssemblyItem,
  AssemblyView,
  AssemblyViewComponent,
  SpecializedCategory,
  SpecializedStageItem,
  SpecializedItemContentType,
  NewAssemblyComponent,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import {
  ContentList,
  ContentListItem,
  MeasureType,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { Guid } from 'guid-typescript';

@Injectable({
  providedIn: 'root',
})
export class AssemblyMapperService {
  mapContentItemToAssembly = (assemblyContent: ContentItem) => {
    const assembly: Assembly = {
      assemblyType: assemblyContent.assemblyType,
      assemblyCategory: assemblyContent.assemblyCategory,
      catalog: assemblyContent.catalog,
      description: assemblyContent.itemDescription,
      itemId: assemblyContent.itemId,
      items: assemblyContent.children?.map(this.mapContentItemToAssemblyItem) || [],
      measureType: assemblyContent.measureType,
      key: assemblyContent.designationKey,
    };

    return assembly;
  };

  mapContentItemToAssemblyItem = (assemblyItemContent: ContentItem) => {
    const item: AssemblyItem = {
      estimateLineItemId: '',
      assemblyItemId: Guid.create().toString(),
      catalog: assemblyItemContent.catalog,
      catalogNumber: assemblyItemContent.catalogNumber,
      calculationBase: assemblyItemContent.assemblyItemCalculationBase,
      componentProperties: {
        finish: assemblyItemContent.finish,
        material: assemblyItemContent.material,
        installationType: assemblyItemContent.installationType,
        color: assemblyItemContent.color,
        upc: assemblyItemContent.itemProps?.upc,
        tsi: assemblyItemContent.itemProps?.tsi,
      },
      frequency: assemblyItemContent.assemblyItemFrequency,
      itemDescription: assemblyItemContent.itemDescription,
      itemId: assemblyItemContent.itemId,
      itemType: assemblyItemContent.itemType,
      laborHours: assemblyItemContent.laborHours,
      laborQuantity: assemblyItemContent.laborQuantity,
      laborValues: assemblyItemContent.laborValues,
      manufacturer: assemblyItemContent.manufacturerName,
      measureType: assemblyItemContent.measureType,
      priceQuantity: assemblyItemContent.priceQuantity,
      quantity: assemblyItemContent.quantity,
      size: assemblyItemContent.size,
      totalQuantity: 0,
      unitPrice: assemblyItemContent.unitPrice,
      discountMultiplier: assemblyItemContent.discountMultiplier,
      netPrice: assemblyItemContent.netPrice,
      priceOrigin: assemblyItemContent.priceOrigin,
      laborOrigin: assemblyItemContent.laborOrigin,
      laborType: assemblyItemContent.laborType,
    };

    return item;
  };

  mapCustomLineItemToAssemblyItem = (lineItem: Partial<EstimateLineItem>): AssemblyItem => {
    const assemblyItem: AssemblyItem = {
      assemblyItemId: Guid.create().toString(),
      catalog: lineItem.catalog,
      componentProperties: lineItem.componentProperties,
      calculationBase: this.getCalculationBaseType(lineItem),
      frequency: lineItem.assemblyProperties?.itemFrequency,
      itemDescription: lineItem.itemDescription,
      itemId: lineItem.itemId,
      itemType: lineItem.itemType,
      laborHours: lineItem.labor,
      laborQuantity: lineItem.laborQuantity,
      laborValues: lineItem.laborValues,
      manufacturer: lineItem.manufacturer,
      measureType: lineItem.measureType,
      priceQuantity: lineItem.priceQuantity,
      quantity: lineItem.assemblyProperties?.itemQuantity,
      size: lineItem.sizeString,
      totalQuantity: lineItem.quantity,
      unitPrice: lineItem.unitPrice,
      netPrice: lineItem.netPrice,
    };

    return assemblyItem;
  };

  getCalculationBaseType = (assemblyItem): CalculationBaseType => {
    if (assemblyItem.assemblyProperties?.calculationBase) {
      return assemblyItem.assemblyProperties.calculationBase;
    }

    if (assemblyItem.calculationBase) {
      return assemblyItem.calculationBase;
    }

    if (assemblyItem.measureType?.toLowerCase() === MeasureType.Length.toLowerCase()) {
      return CalculationBaseType.Length;
    }

    return CalculationBaseType.Count;
  };

  mapAssemblyItemToLineItem = (assemblyItem: AssemblyItem): Partial<EstimateLineItem> => {
    const lineItem: Partial<EstimateLineItem> = {
      id: assemblyItem.assemblyItemId,
      assemblyProperties: {
        itemFrequency: assemblyItem.frequency,
        itemQuantity: assemblyItem.quantity,
        calculationBase: this.getCalculationBaseType(assemblyItem),
      },
      catalog: assemblyItem.catalog as Catalog,
      catalogNumber: assemblyItem.catalogNumber,
      componentProperties: assemblyItem.componentProperties,
      itemDescription: assemblyItem.itemDescription,
      itemId: assemblyItem.itemId,
      itemType: assemblyItem.itemType,
      labor: assemblyItem.laborHours,
      laborValues: assemblyItem.laborValues,
      laborQuantity: assemblyItem.laborQuantity,
      manufacturer: assemblyItem.manufacturer,
      measureType: assemblyItem.measureType,
      priceQuantity: assemblyItem.priceQuantity,
      quantity: assemblyItem.totalQuantity,
      sizeString: assemblyItem.size,
      unitPrice: assemblyItem.unitPrice,
      netPrice: assemblyItem.netPrice,
      discountMultiplier: assemblyItem.discountMultiplier,
      priceOrigin: assemblyItem.priceOrigin,
      laborOrigin: assemblyItem.laborOrigin,
      laborType: assemblyItem.laborType,
    };

    return lineItem;
  };

  mapDefinitionToAssembly(assemblyDefinition: AssemblyDefinition): Assembly {
    return {
      assemblyType: assemblyDefinition.assemblyType,
      assemblyCategory: assemblyDefinition.assemblyCategory,
      catalog: assemblyDefinition.catalog,
      description: assemblyDefinition.itemDescription,
      itemId: assemblyDefinition.itemId,
      items: assemblyDefinition.components.map((c) => {
        return {
          assemblyItemId: Guid.create().toString(),
          calculationBase: c.calculationBase,
          catalog: c.catalog,
          catalogNumber: c.catalogNumber,
          componentProperties: {
            color: c.color,
            finish: c.finish,
            installationType: c.installationType,
            material: c.material,
            upc: c.upc,
            tsi: c.tsi,
          },
          discountMultiplier: c.discountMultiplier,
          frequency: c.itemFrequency,
          itemDescription: c.itemDescription,
          itemId: c.itemId,
          itemType: c.itemType,
          laborHours: c.labor,
          laborOrigin: c.laborOrigin,
          laborQuantity: c.laborQuantity,
          laborType: c.laborType,
          laborValues: c.laborValues,
          manufacturer: c.manufacturer,
          measureType: c.measureType,
          netPrice: c.netPrice,
          priceOrigin: c.priceOrigin,
          priceQuantity: c.priceQuantity,
          quantity: c.itemQuantity,
          size: c.sizeString,
          unitPrice: c.unitPrice,
        };
      }),
      measureType: assemblyDefinition.measureType,
    } as Assembly;
  }

  mapComponentDefinitionToLineItem(
    assemblyComponentDefinition: AssemblyComponentDefinition
  ): Partial<EstimateLineItem> {
    const def = assemblyComponentDefinition;
    const lineItem: Partial<EstimateLineItem> = {
      id: Guid.create().toString(),
      assemblyProperties: {
        calculationBase: def.calculationBase,
        itemFrequency: def.itemFrequency,
        itemQuantity: def.itemQuantity,
      },
      catalog: def.catalog as Catalog,
      catalogNumber: def.catalogNumber,
      componentProperties: {
        color: def.color,
        finish: def.finish,
        installationType: def.installationType,
        material: def.material,
        upc: def.upc,
        tsi: def.tsi,
      },
      discountMultiplier: def.discountMultiplier,
      itemDescription: def.itemDescription,
      itemId: def.itemId,
      itemType: def.itemType,
      labor: def.labor,
      laborOrigin: def.laborOrigin,
      laborQuantity: def.laborQuantity,
      laborType: def.laborType,
      laborValues: def.laborValues,
      manufacturer: def.manufacturer,
      measureType: def.measureType,
      netPrice: def.netPrice,
      origin: def.origin,
      priceOrigin: def.priceOrigin,
      priceQuantity: def.priceQuantity,
      quantity: def.itemQuantity,
      sizeString: def.sizeString,
      unitPrice: def.unitPrice,
    };
    return lineItem;
  }

  mapAssemblyItemToNewAssemblyComponent(item: AssemblyItem): NewAssemblyComponent {
    return {
      calculationBaseType: item.calculationBase,
      catalog: item.catalog,
      catalogNumber: item.catalogNumber,
      color: item.componentProperties?.color,
      discountMultiplier: item.discountMultiplier,
      finish: item.componentProperties?.finish,
      id: item.assemblyItemId,
      installationType: item.componentProperties?.installationType,
      itemDescription: item.itemDescription,
      itemFrequency: item.frequency,
      itemId: item.itemId,
      itemQuantity: item.quantity,
      itemType: item.itemType,
      labor: item.laborHours,
      laborOrigin: item.laborOrigin,
      laborQuantity: item.laborQuantity,
      laborType: item.laborType,
      laborValues: item.laborValues,
      manufacturer: item.manufacturer,
      material: item.componentProperties?.material,
      measureType: item.measureType,
      netPrice: item.netPrice,
      origin: Origin.Manual,
      priceOrigin: item.priceOrigin,
      priceQuantity: item.priceQuantity,
      sizeString: item.size,
      unitPrice: item.unitPrice,
      upc: item.componentProperties?.upc,
      tsi: item.componentProperties?.tsi,
    };
  }

  mapEstimateLineItemToAssemblyItem(
    item: EstimateLineItem,
    assemblyCount: number,
    assemblyLength: number
  ): AssemblyItem {
    return {
      assemblyItemId: item.id ?? Guid.create().toString(),
      catalog: item.catalog,
      catalogNumber: item.catalogNumber,
      calculationBase: item.assemblyProperties?.calculationBase, //calculation base
      componentProperties: item.componentProperties,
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
      discountMultiplier: item.discountMultiplier,
      netPrice: item.netPrice,
      priceOrigin: item.priceOrigin,
      laborOrigin: item.laborOrigin,
      laborType: item.laborType,
    } as AssemblyItem;
  }

  mapAssemblyViewToAssembly(assemblyView: AssemblyView): Assembly {
    return {
      id: assemblyView.header.id,
      assemblyType: assemblyView.header.assemblyType,
      assemblyCategory: assemblyView.header.assemblyCategory,
      catalog: assemblyView.header.catalog,
      description: assemblyView.header.itemDescription,
      itemId: assemblyView.header.itemId,
      items: this.mapAssemblyViewToAssemblyItems(assemblyView.components),
      measureType: assemblyView.header.measureType,
      length: assemblyView.header.length,
      count: assemblyView.header.count,
      annotationGroupId: assemblyView.header.annotationGroupId,
      estimateLineItemId: assemblyView.header.id,
    } as Assembly;
  }

  private mapAssemblyViewToAssemblyItems(components: AssemblyViewComponent[]): AssemblyItem[] {
    return components.map((component) => this.mapAssemblyViewComponentToAssemblyItem(component));
  }

  private mapAssemblyViewComponentToAssemblyItem(component: AssemblyViewComponent): AssemblyItem {
    return {
      assemblyItemId: component.id,
      catalog: component.catalog,
      catalogNumber: component.catalogNumber,
      calculationBase: component.calculationBase,
      componentProperties: {
        color: component.color,
        finish: component.finish,
        installationType: component.installationType,
        material: component.material,
        upc: component.upc,
        tsi: component.tsi,
      },
      frequency: component.itemFrequency,
      itemDescription: component.itemDescription,
      itemId: component.itemId,
      itemType: component.itemType,
      laborHours: component.labor,
      laborQuantity: component.laborQuantity,
      laborValues: component.laborValues,
      manufacturer: component.manufacturer,
      measureType: component.measureType,
      priceQuantity: component.priceQuantity,
      quantity: component.quantity,
      size: component.sizeString,
      totalQuantity: component.quantity,
      unitPrice: component.unitPrice,
      discountMultiplier: component.discountMultiplier,
      netPrice: component.netPrice,
      priceOrigin: component.priceOrigin,
      laborOrigin: component.laborOrigin,
      laborType: component.laborType,
    } as AssemblyItem;
  }

  private mapAssemblyViewComponentToEstimateLineItem(
    assemblyView: AssemblyView,
    component: AssemblyViewComponent
  ): EstimateLineItem {
    return {
      id: component.id,
      estimateId: assemblyView.header.estimateId,
      annotationGroupId: assemblyView.header.annotationGroupId,
      assemblyProperties: {
        itemFrequency: component.itemFrequency,
        itemQuantity: component.itemQuantity,
        calculationBase: component.calculationBase,
      },
      assemblyCount: assemblyView.header.count,
      assemblyLength: assemblyView.header.length,
      assemblyType: assemblyView.header.assemblyType,
      assemblyCategory: assemblyView.header.assemblyCategory,
      catalog: component.catalog as Catalog,
      catalogNumber: component.catalogNumber,
      componentProperties: {
        color: component.color,
        finish: component.finish,
        installationType: component.installationType,
        material: component.material,
        upc: component.upc,
        tsi: component.tsi,
      },
      discountMultiplier: component.discountMultiplier,
      isAssembly: false,
      itemDescription: component.itemDescription,
      itemId: component.itemId,
      itemType: component.itemType,
      labor: component.labor,
      laborTotal: component.labor,
      laborQuantity: component.laborQuantity,
      laborValues: component.laborValues,
      manufacturer: component.manufacturer,
      material: component.material,
      measureType: component.measureType,
      netPrice: component.netPrice,
      origin: Origin.Manual,
      priceOrigin: component.priceOrigin,
      priceQuantity: component.priceQuantity,
      priceTotal: component.netPrice,
      quantity: component.quantity,
      sizeString: component.sizeString,
      sizes: [],
      unitPrice: component.unitPrice,
      wbsMetadata: {},
      laborOrigin: component.laborOrigin,
      laborType: component.laborType,
    } as EstimateLineItem;
  }

  mapAssemblyViewToEstimateLineItem(assemblyView: AssemblyView): EstimateLineItem[] {
    return assemblyView.components.map((component) =>
      this.mapAssemblyViewComponentToEstimateLineItem(assemblyView, component)
    );
  }

  mapContentListItemToSpecializedStageItem(item: ContentListItem, listId?: string): SpecializedStageItem {
    return {
      id: item.id,
      contentType: SpecializedItemContentType.Item,
      description: item.description,
      category: item.itemProps?.itemCategory as SpecializedCategory,
      itemId: item.sourceIdentifier,
      listId: listId,
    };
  }

  mapLengthCountAssemblyDetailToSpecializedStageAssembly(
    assembly: LengthCountAssemblyDetail,
    listId?: string
  ): SpecializedStageItem {
    return {
      id: assembly.assemblyId,
      contentType: SpecializedItemContentType.Assembly,
      description: assembly.name,
      category: assembly.assemblyCategory as SpecializedCategory,
      listId: listId,
    };
  }

  mapContentListToSpecializedStageList(list: ContentList, listId?: string): SpecializedStageItem {
    return {
      id: list.id,
      contentType: SpecializedItemContentType.List,
      description: list.description,
      category: AssemblyCategory.SpecializedWiring as SpecializedCategory,
      listId: listId,
    };
  }
}

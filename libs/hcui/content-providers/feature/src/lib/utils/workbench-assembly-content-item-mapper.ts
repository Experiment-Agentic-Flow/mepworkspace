import { Injectable } from '@angular/core';
import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  ContentItem,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyComponent,
  AssemblyItemSourceType,
  LengthCountAssemblyComponent,
} from '@hcworkspace/shared/content/provider/model';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { LaborHelperService } from '@hcworkspace/shared/estimating/content-provider/item-library/util';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: 'root' })
export class WorkbenchAssemblyContentItemMapper {
  constructor(private laborHelperService: LaborHelperService) {}

  mapAssemblyDetailsToContentItem(
    assemblyId: string,
    assembly: any,
    catalog: string,
    laborUnits: LaborUnits
  ): ContentItem {
    const item: ContentItem = {
      assemblyType: assembly.assemblyType,
      assemblyCategory: assembly.assemblyCategory ?? AssemblyCategory.Assembly,
      itemId: assembly.assemblyId ? assembly.assemblyId : assemblyId,
      itemDescription: assembly.name,
      catalogNumber: undefined,
      children: this.mapSplitPriceLaborAssemblyComponentToContentItem(
        assembly.components ? assembly.components : assembly.items,
        laborUnits
      ),
      laborHours: undefined,
      manufacturerName: undefined,
      measureType: undefined,
      priceQuantity: 0,
      laborQuantity: 0,
      size: undefined,
      unitPrice: undefined,
      catalog,
      itemProps: {
        itemType: 'Assembly',
      },
      designationKey: assembly.designationKey,
    };

    if (item.children.length > 0) {
      item.assemblyType = this.determineAssemblyTypeFromChildren(item.children);
    }

    switch (item.assemblyType) {
      case AssemblyType.Count: {
        item.measureType = ItemMeasureType.Count;
        break;
      }
      case AssemblyType.LengthAndCount:
      case AssemblyType.Length: {
        item.measureType = ItemMeasureType.Length;
        break;
      }
    }

    return item;
  }

  private mapSplitPriceLaborAssemblyComponentToContentItem(
    assemblyComponents: AssemblyComponent[] | LengthCountAssemblyComponent[],
    laborUnits: LaborUnits
  ): ContentItem[] {
    return assemblyComponents.map(
      (component) =>
        <ContentItem>{
          itemId: component.componentId,
          itemDescription: component.productName,
          itemType: component.productClass,
          manufacturerName: component.manufacturerName,
          installationType: component.installationType,
          material: component.material,
          color: component.color,
          finish: component.finish,
          size: this.determineSize(component.componentName),
          catalogNumber: component.catalogNumber,
          quantity: component.quantity,
          materialName: component.material,
          measureType: component.measureType,
          priceQuantity: component.pricing?.uomQuantity,
          laborQuantity: component.labor?.uomQuantity,
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component, laborUnits),
          laborValues: component.labor?.laborValues,
          catalog: component.catalog,
          assemblyItemFrequency: component.frequency,
          assemblyItemCalculationBase: component.calculationType,
          itemProps: {
            isQuotedItem: component.isQuotedItem,
            upc: component?.upc,
            tsi: component?.tsi,
          },
        }
    );
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' && componentName !== 'Not Specified' ? componentName : 'No Size';
  }

  private setUnitPrice(component: any): number {
    let unitPrice = 0;
    if (component.traser?.column3Price) {
      unitPrice = component.traser.column3Price;
    }
    if (component.pricing?.list) {
      unitPrice = component.pricing.list;
    }
    return unitPrice;
  }

  private setLaborHours(component: any, laborUnits: LaborUnits): number {
    const laborValues = component.labor?.laborValues;
    let laborHours = 0;

    if (component.accubid?.labor) {
      laborHours = component.accubid.labor;
    }
    if (component.labor?.value) {
      laborHours = component.labor.value;
    }

    const isCustomLibrary = component.source === AssemblyItemSourceType.ContentListManager;
    return isCustomLibrary
      ? this.laborHelperService.getCustomItemLaborValueFromLaborValues(laborHours, laborValues, laborUnits)
      : discoveryItemMapper.laborHoursFromLaborValue(laborHours, laborValues, laborUnits);
  }

  private determineAssemblyTypeFromChildren(children: ContentItem[]): AssemblyType {
    const childrenCalculationTypes: CalculationBaseType[] = children.map((child) => child.assemblyItemCalculationBase);
    const hasCount = childrenCalculationTypes.includes(CalculationBaseType.Count);
    const hasLength = childrenCalculationTypes.includes(CalculationBaseType.Length);

    if (hasCount && hasLength) {
      return AssemblyType.LengthAndCount;
    } else if (hasCount) {
      return AssemblyType.Count;
    } else {
      return AssemblyType.Length;
    }
  }
}

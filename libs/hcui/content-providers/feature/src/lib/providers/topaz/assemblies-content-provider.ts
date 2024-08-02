import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import {
  Assembly,
  AssemblyType,
  Catalog,
  ContentItem,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { AssemblySearchService } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import {
  AssemblyComponent,
  LengthCountAssemblyComponent,
  LengthCountAssemblyDetail,
} from '@hcworkspace/shared/content/provider/model';
import { StateService } from '../../application-services/state.service';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';

@Injectable({ providedIn: 'root' })
export class AssembliesContentProvider implements ContentProvider<Assembly> {
  providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
  private laborUnits: LaborUnits;
  private isAssemblyItemsEnhancementsEnabled: boolean;

  constructor(private assemblySearchService: AssemblySearchService, private stateService: StateService) {
    this.stateService.laborUnits$.subscribe((laborUnits) => (this.laborUnits = laborUnits));
    this.stateService.featureAssemblyItemsEnhancements$.subscribe((isAssemblyItemsEnhancementsEnabled) => (this.isAssemblyItemsEnhancementsEnabled = isAssemblyItemsEnhancementsEnabled));
  }

  getContentDetails(assemblyId: string) {
    return this.assemblySearchService.getAssemblyDetails(assemblyId, this.isAssemblyItemsEnhancementsEnabled).pipe(
      map((assembly: LengthCountAssemblyDetail) => {
        const item: ContentItem = {
          assemblyType: assembly.assemblyType as AssemblyType,
          itemId: assembly.assemblyId,
          itemDescription: assembly.name,
          catalogNumber: undefined,
          children: this.mapSplitPriceLaborAssemblyComponentToContentItem(assembly.components),
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: undefined,
          priceQuantity: 0,
          laborQuantity: 0,
          size: undefined,
          unitPrice: undefined,
          catalog: Catalog.Assemblies,
          itemProps: {
            itemType: assembly.group,
          },
        };

        const assemblyType =
          (item.assemblyType as string) === 'Count'
            ? AssemblyType.Count
            : (item.assemblyType as string) === 'Length'
            ? AssemblyType.Length
            : (item.assemblyType as string) === 'Length & Count'
            ? AssemblyType.LengthAndCount
            : item.assemblyType;
        item.assemblyType = assemblyType;

        switch (item.assemblyType) {
          case undefined:
          case null:
          case AssemblyType.Count: {
            item.measureType = ItemMeasureType.Count;
            break;
          }
          case AssemblyType.LengthAndCount:
          case AssemblyType.Length: {
            item.measureType = ItemMeasureType.Length;
            break;
          }
          default: {
            break;
          }
        }

        return item;
      })
    );
  }

  private mapSplitPriceLaborAssemblyComponentToContentItem(
    assemblyComponents: AssemblyComponent[] | LengthCountAssemblyComponent[]
  ): ContentItem[] {
    const mappedItems = assemblyComponents.map(
      (component) =>
        <ContentItem>{
          itemId: component.componentId,
          itemDescription: component.productName,
          itemType: component.productClass,
          manufacturerName: component.manufacturerName,
          size: this.determineSize(component.componentName),
          catalogNumber: component.catalogNumber,
          quantity: component.quantity,
          materialName: component.material,
          measureType: this.setMeasureType(component),
          priceQuantity: component.pricing?.uomQuantity,
          laborQuantity: component.labor?.uomQuantity,
          unitPrice: this.setUnitPrice(component),
          laborHours: this.setLaborHours(component),
          laborValues: component.labor?.laborValues,
          catalog: Catalog.Assemblies,
          assemblyItemFrequency: component.frequency,
          assemblyItemCalculationBase: component.calculationType,
        }
    );
    return mappedItems;
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' ? componentName : 'No Size';
  }

  private setUnitPrice(component) {
    let unitPrice = 0;
    if (component.traser?.column3Price) {
      unitPrice = component.traser.column3Price;
    }
    if (component.pricing?.list) {
      unitPrice = component.pricing.list;
    }
    return unitPrice;
  }

  private setLaborHours(component) {
    let laborValues = component.labor?.laborValues;
    let laborHours = 0;

    if (component.accubid?.labor) {
      laborHours = component.accubid.labor;
    }
    if (component.labor?.value) {
      laborHours = component.labor.value;
    }

    return discoveryItemMapper.laborHoursFromLaborValue(laborHours, laborValues, this.laborUnits);
  }

  private setMeasureType(component): string {
    const measureType = component.measureType ?? component.calculationType;
    return measureType ? measureType.toLowerCase() : 'count';
  }
}

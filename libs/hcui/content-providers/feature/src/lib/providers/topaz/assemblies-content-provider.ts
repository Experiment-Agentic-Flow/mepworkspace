import { Injectable } from '@angular/core';
import {
  Assembly,
  AssemblyCategory,
  AssemblyType,
  Catalog,
  ContentItem,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyComponent,
  LengthCountAssemblyComponent,
  LengthCountAssemblyDetail,
} from '@hcworkspace/shared/content/provider/model';
import { AssemblySearchService } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';

@Injectable({ providedIn: 'root' })
export class AssembliesContentProvider implements ContentProvider<Assembly> {
  providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
  private laborUnits: LaborUnits;

  constructor(
    private assemblySearchService: AssemblySearchService,
    private assemblyLibrarySearchService: AssemblyLibrarySearchService,
    private estimatsApi: EstimatesApi
  ) {
    this.estimatsApi.laborUnits$.subscribe((laborUnits) => (this.laborUnits = laborUnits));
  }

  getContentDetails(assemblyId: string): Observable<ContentItem> {
    const itemDetails$ = this.assemblySearchService.getAssemblyDetails(assemblyId);
    return this.processAssemblyDetails(itemDetails$);
  }

  getAssemblySeededDetails(assemblyId: string): Observable<ContentItem> {
    const itemDetails$ = this.assemblyLibrarySearchService.getAssemblySeededDetails(assemblyId);
    return this.processAssemblyDetails(itemDetails$);
  }

   private processAssemblyDetails(itemDetails$: Observable<any>): Observable<ContentItem> {
    return itemDetails$.pipe(
      map((assembly: LengthCountAssemblyDetail) => {
        const item: ContentItem = {
          assemblyType: assembly.assemblyType as AssemblyType,
          assemblyCategory: AssemblyCategory.Assembly,
          itemId: assembly.assemblyId,
          itemDescription: assembly.name,
          catalogNumber: undefined,
          children: this.mapSplitPriceLaborAssemblyComponentToContentItem(
            assembly.components ? assembly.components : assembly.items
          ),
          laborHours: undefined,
          manufacturerName: undefined,
          measureType: undefined,
          priceQuantity: 0,
          laborQuantity: 0,
          size: undefined,
          unitPrice: undefined,
          catalog: Catalog.Assemblies,
          itemProps: {
            itemType: assembly.group ? assembly.group : 'Assembly',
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
          catalog: Catalog.TopazComponent,
          assemblyItemFrequency: component.frequency,
          assemblyItemCalculationBase: component.calculationType,
          itemProps: {
            upc: component?.upc,
            tsi: component?.tsi,
          }
        }
    );
    return mappedItems;
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' && componentName !== 'Not Specified' ? componentName : 'No Size';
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

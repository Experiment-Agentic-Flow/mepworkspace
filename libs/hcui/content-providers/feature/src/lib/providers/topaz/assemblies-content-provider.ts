import { inject, Injectable } from '@angular/core';
import {
  Assembly,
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
import { AssemblySearchService } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { DiscountOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable } from 'rxjs';
import { filter, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Injectable({ providedIn: 'root' })
export class AssembliesContentProvider implements ContentProvider<Assembly> {
  providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
  private laborUnits: LaborUnits;
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);
  private readonly trimbleContentExplorerHelperService = inject(TrimbleContentExplorerHelperService);

  constructor(
    private assemblySearchService: AssemblySearchService,
    private stateService: StateService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.stateService.laborUnits$.subscribe((laborUnits) => (this.laborUnits = laborUnits));
  }

  getContentDetails(assemblyId: string): Observable<ContentItem> {
    const itemDetails$ = this.assemblySearchService.getAssemblyDetails(assemblyId);
    return itemDetails$.pipe(
      withLatestFrom(this.featureFlagsApi.featureTopazUserPricing$),
      switchMap(([assembly, featureTopazUserPricing]: [LengthCountAssemblyDetail, boolean]) => {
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
        return featureTopazUserPricing
          ? this.setChildrenCustomProperties(item.children).then((updatedChildren) => {
              return {
                ...item,
                children: updatedChildren,
              };
            })
          : Promise.resolve(item);
      })
    );
  }

  private setChildrenCustomProperties(children: ContentItem[]): Promise<ContentItem[]> {
    const childrenIds = children.map((item) => item.itemId);
    this.trimbleContentExplorerApi.getExtendedData(childrenIds);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerApi.extendedData$
        .pipe(
          filter((extendedData) => !!extendedData),
          take(1)
        )
        .subscribe((extendedData) => {
          const contentItemsWithExtendedDataMap = new Map(extendedData.map((item) => [item.sourceIdentifier, item]));

          const data: ContentItem[] = children.map((item) => {
            const contentItemWithExtendedData = contentItemsWithExtendedDataMap.get(item.itemId);
            const extendedDiscoveryItem = this.trimbleContentExplorerHelperService.calculateCustomProperties(
              item as unknown as DiscoveryItem,
              contentItemWithExtendedData
            );

            //TODO: will be replace with this.trimbleContentExplorerHelperService.calculateCustomProperties in HON-27781
            item.netPrice = extendedDiscoveryItem.netPrice;
            item.discountMultiplier = extendedDiscoveryItem.discountMultiplier;
            item.priceOrigin = extendedDiscoveryItem.netPriceManuallyChanged ? PriceOrigin.CompanyDefined : null;
            item.discountOrigin = extendedDiscoveryItem.discountMultiplierManuallyChanged
              ? DiscountOrigin.CompanyDefined
              : null;

            return item;
          });
          return resolve(data);
        });
    });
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

import { inject, Injectable } from '@angular/core';
import { TrimbleContentExplorerFacade } from '@hcworkspace/shared/estimating/item-library/data-access';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { AssemblyItemUi } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { DiscountOrigin, LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { filter, take } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerHelperService {
  private readonly trimbleContentExplorerFacade = inject(TrimbleContentExplorerFacade);
  // private readonly estimateApi = inject(EstimatesApi);
  // private laborUnits: LaborUnits;

  constructor() {
    // this.estimateApi.laborUnits$.pipe(take(1)).subscribe((laborUnits) => {
    //   this.laborUnits = laborUnits;
    // });
  }

  calculateCustomProperties(
    topazData: DiscoveryItem,
    foundExtendedAttributesItem: TrimbleContentListItem
  ): ExtendedDiscoveryItem {
    let resultItem: ExtendedDiscoveryItem = {
      ...topazData,
      discountMultiplier: 1,
      netPrice: topazData.unitPrice,
      customLabor: topazData.laborHours != null ? Number(topazData.laborHours) : topazData.laborHours, //laborHours is string in topaz
      extendedDataId: foundExtendedAttributesItem?.id,
      customLaborManuallyChanged: false,
      netPriceManuallyChanged: false,
      discountMultiplierManuallyChanged: false,
    };

    if (foundExtendedAttributesItem?.itemProps.customLabor != null) {
      resultItem.customLabor = foundExtendedAttributesItem.itemProps.customLabor;
      resultItem.customLaborManuallyChanged = true;
    }

    if (foundExtendedAttributesItem?.itemProps.discountMultiplier != null) {
      resultItem.discountMultiplier = foundExtendedAttributesItem.itemProps.discountMultiplier;
      resultItem.discountMultiplierManuallyChanged = true;
      resultItem.netPrice = resultItem.unitPrice
        ? resultItem.unitPrice * resultItem.discountMultiplier
        : resultItem.unitPrice;
    }

    if (foundExtendedAttributesItem?.itemProps.netPrice != null) {
      resultItem.netPrice = foundExtendedAttributesItem.itemProps.netPrice;
      resultItem.netPriceManuallyChanged = true;
      resultItem.discountMultiplier = resultItem.unitPrice ? resultItem.netPrice / resultItem.unitPrice : 1;
    }

    return resultItem;
  }

  public setCustomProperties(contentItems: ContentItem[], laborUnit: LaborUnits): Promise<ContentItem[]> {
    const childrenIds = contentItems.map((item) => item.itemId);
    this.trimbleContentExplorerFacade.getExtendedData(childrenIds);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerFacade.extendedData$
        .pipe(
          filter((extendedData) => !!extendedData),
          take(1)
        )
        .subscribe((extendedData) => {
          const contentItemsWithExtendedDataMap = new Map(extendedData.map((item) => [item.sourceIdentifier, item]));

          const data: ContentItem[] = contentItems.map((item) => {
            const contentItemWithExtendedData = contentItemsWithExtendedDataMap.get(item.itemId);
            const extendedDiscoveryItem = this.calculateCustomProperties(
              item as unknown as DiscoveryItem,
              contentItemWithExtendedData
            );

            const configuredChildData = this.configureContentItem(item, extendedDiscoveryItem, laborUnit);

            return configuredChildData;
          });
          return resolve(data);
        });
    });
  }

  public setCustomPropertiesForAssemblies(topazData: AssemblyItemUi[]): Promise<AssemblyItemUi[]> {
    const topazIds = topazData.map((item) => item.sourceId);

    this.trimbleContentExplorerFacade.getExtendedData(topazIds);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerFacade.extendedData$
        .pipe(
          filter((extendedData) => !!extendedData),
          take(1)
        )
        .subscribe((extendedData) => {
          const customItemsListMap = this.createMapOfCustomItems(extendedData);

          const data = topazData.map((item) => {
            const foundExtendedAttributesItem = customItemsListMap.get(item.sourceId);

            return this.updateCustomPropertiesForAssemblyItem(item, foundExtendedAttributesItem);
          });
          return resolve(data);
        });
    });
  }

  private createMapOfCustomItems(items: TrimbleContentListItem[]): Map<string, TrimbleContentListItem> {
    const map = new Map<string, TrimbleContentListItem>();
    items.forEach((item) => {
      map.set(item.sourceIdentifier, item);
    });
    return map;
  }


  updateCustomPropertiesForAssemblyItem(
    assemblyItem: AssemblyItemUi,
    extendedAttributesItem: TrimbleContentListItem
  ): AssemblyItemUi {
    let resultItem: AssemblyItemUi = {
      ...assemblyItem,
    };

    if (extendedAttributesItem?.itemProps.customLabor != null) {
      resultItem.labor = extendedAttributesItem.itemProps.customLabor;
    }

    if (extendedAttributesItem?.itemProps.discountMultiplier != null) {
      resultItem.price = assemblyItem.price
        ? assemblyItem.price * extendedAttributesItem.itemProps.discountMultiplier
        : assemblyItem.price;
    }

    if (extendedAttributesItem?.itemProps.netPrice != null) {
      resultItem.price = extendedAttributesItem.itemProps.netPrice;
    }

    return resultItem;
  }

  configureContentItem(
    baseContentItem: ContentItem,
    extendedDiscoveryItem: ExtendedDiscoveryItem,
    laborUnit: LaborUnits
  ): ContentItem {
    const netPrice = extendedDiscoveryItem.netPrice;
    const discountMultiplier = extendedDiscoveryItem.discountMultiplier;
    const priceOrigin = extendedDiscoveryItem.netPriceManuallyChanged ? PriceOrigin.CompanyDefined : null;
    const discountOrigin = extendedDiscoveryItem.discountMultiplierManuallyChanged
      ? DiscountOrigin.CompanyDefined
      : null;
    const laborType = laborUnit;
    const hasCustomLaborManuallyChanged = extendedDiscoveryItem.customLaborManuallyChanged;
    if (hasCustomLaborManuallyChanged) {
      extendedDiscoveryItem.laborValues[LaborUnits.CustomLabor] = extendedDiscoveryItem.customLabor;
    }
    const isCompanyDefinedLabor = hasCustomLaborManuallyChanged && laborUnit === LaborUnits.TrimbleLabor;
    const laborOrigin = isCompanyDefinedLabor ? LaborOrigin.CompanyDefined : null;
    const laborHours = isCompanyDefinedLabor ? extendedDiscoveryItem.customLabor : baseContentItem.laborHours;

    const item: ContentItem = {
      ...baseContentItem,
      netPrice,
      priceOrigin,

      discountOrigin,
      discountMultiplier,
      laborHours,
      laborType,
      laborOrigin,
      laborValues: extendedDiscoveryItem.laborValues,
    };
    return item;
  }
}

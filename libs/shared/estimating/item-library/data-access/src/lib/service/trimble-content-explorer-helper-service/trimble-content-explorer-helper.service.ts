import { inject, Injectable } from '@angular/core';
import { TrimbleContentExplorerFacade } from '@hcworkspace/shared/estimating/item-library/data-access';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { filter, map, take, withLatestFrom } from 'rxjs';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerHelperService {
  private readonly trimbleContentExplorerFacade = inject(TrimbleContentExplorerFacade);

  private calculateCustomProperties(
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

  private configureContentItem(
    baseContentItem: ContentItem,
    extendedDiscoveryItem: ExtendedDiscoveryItem,
    laborUnit: LaborUnits
  ): ContentItem {
    // Apply price properties from extended item
    const priceOrigin = this.setPriceOrigin(
      extendedDiscoveryItem.netPriceManuallyChanged,
      extendedDiscoveryItem.discountMultiplierManuallyChanged
    );

    let laborHours = baseContentItem.laborHours;
    let laborOrigin = null;

    // Handle custom labor configuration if it's been manually changed
    if (extendedDiscoveryItem.customLaborManuallyChanged) {
      // Set custom labor value and update labor values
      this.updateLaborValues(extendedDiscoveryItem);

      // If using a supported labor unit, update labor hours and origin
      if (this.isSupportedCompanyDefinedLaborUnit(laborUnit)) {
        laborOrigin = LaborOrigin.CompanyDefined;
        laborHours = this.getLaborValueForUnit(extendedDiscoveryItem, laborUnit);
      }
    }

    // Create and return the configured content item
    return {
      ...baseContentItem,
      netPrice: extendedDiscoveryItem.netPrice,
      discountMultiplier: extendedDiscoveryItem.discountMultiplier,
      priceOrigin,
      laborHours,
      laborType: laborUnit,
      laborOrigin,
      laborValues: extendedDiscoveryItem.laborValues,
    };
  }

  /**
   * Updates labor values based on custom labor
   */
  private updateLaborValues(item: ExtendedDiscoveryItem): void {
    item.laborValues[LaborUnits.CustomLabor] = item.customLabor;
    discoveryItemMapper.updateLabor2And3WithFixedFactors(item.laborValues, item.customLabor);
  }

  /**
   * Checks if the labor unit is supported for company-defined labor
   */
  isSupportedCompanyDefinedLaborUnit(laborUnit: LaborUnits): boolean {
    return [
      LaborUnits.TrimbleLabor,
      LaborUnits.Labor2,
      LaborUnits.Labor3
    ].includes(laborUnit);
  }

  /**
   * Gets the appropriate labor value for the specified labor unit
   */
  getLaborValueForUnit(extendedDiscoveryItem: ExtendedDiscoveryItem, laborUnit: LaborUnits): number {
    return laborUnit === LaborUnits.TrimbleLabor
      ? extendedDiscoveryItem.laborValues[LaborUnits.CustomLabor]
      : extendedDiscoveryItem.laborValues[laborUnit];
  }

  setPriceOrigin(netPriceManuallyChanged: boolean, discountMultiplierManuallyChanged: boolean) {
    if (discountMultiplierManuallyChanged) {
      return PriceOrigin.CompanyDiscounted;
    }

    if (netPriceManuallyChanged) {
      return PriceOrigin.CompanyDefined;
    }

    return PriceOrigin.None;
  }

  updateContentItemsWithCustomProperties(contentItems: ContentItem[], laborUnit: LaborUnits): Promise<ContentItem[]> {
    const itemIds = contentItems.map((item) => item.itemId);
    this.trimbleContentExplorerFacade.getExtendedData(itemIds);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerFacade.extendedData$
        .pipe(
          withLatestFrom(this.trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$),
          filter(([extendedData, _]) => extendedData !== undefined),
          take(1)
        )
        .subscribe(([extendedData, extendedDataLoadedSuccessfully]) => {
          if (!extendedDataLoadedSuccessfully) {
            return reject();
          }
          const contentItemsWithExtendedDataMap = this.createMapOfCustomItems(extendedData);

          const data: ContentItem[] = contentItems.map((item) => {
            const contentItemWithExtendedData = contentItemsWithExtendedDataMap.get(item.itemId);
            const extendedDiscoveryItem = this.calculateCustomProperties(
              item as unknown as DiscoveryItem,
              contentItemWithExtendedData
            );

            const configuredData = this.configureContentItem(item, extendedDiscoveryItem, laborUnit);

            return configuredData;
          });
          return resolve(data);
        });
    });
  }

  updateDiscoveryItemsWithCustomProperties(items: DiscoveryItem[], laborUnit: LaborUnits): Promise<DiscoveryItem[]> {
    return this.extendDiscoveryItemsWithCustomProperties(items, true).then((updatedItems) => {
      return updatedItems.map((item) => {
        const clonedItem = { ...item };
        clonedItem.unitPrice = clonedItem.netPrice;

        let laborHours = clonedItem.laborHours;
        if (clonedItem.customLaborManuallyChanged) {
          clonedItem.laborValues[LaborUnits.CustomLabor] = clonedItem.customLabor;
          discoveryItemMapper.updateLabor2And3WithFixedFactors(clonedItem.laborValues, clonedItem.customLabor);

          if (this.isSupportedCompanyDefinedLaborUnit(laborUnit)) {
            laborHours = this.getLaborValueForUnit(clonedItem, laborUnit);
          }
        }

        clonedItem.laborHours = laborHours;
        return clonedItem as DiscoveryItem;
      });
    });
  }



  extendDiscoveryItemsWithCustomProperties(
    topazData: DiscoveryItem[],
    needRefreshData: boolean
  ): Promise<ExtendedDiscoveryItem[]> {
    const topazIds = topazData.map((item) => item.id);

    if (needRefreshData) {
      this.trimbleContentExplorerFacade.getExtendedData(topazIds);
    }

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerFacade.extendedData$
        .pipe(
          withLatestFrom(this.trimbleContentExplorerFacade.extendedDataLoadedSuccessfully$),
          filter(([extendedData, _]) => extendedData !== undefined),
          take(1),
          map(([extendedData, extendedDataLoadedSuccessfully]) => {
            if (!extendedDataLoadedSuccessfully) {
              throw new Error('Unable to load extended data');
            }
            return this.createMapOfCustomItems(extendedData);
          })
        )
        .subscribe({
          next: (contentListItemsMap) => {
            const data: ExtendedDiscoveryItem[] = topazData.map((item) => {
              const foundExtendedAttributesItem = contentListItemsMap.get(item.id);
              return this.calculateCustomProperties(item, foundExtendedAttributesItem);
            });
            resolve(data);
          },
          error: () => reject(),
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

  // private calculateLaborHoursForUnit(extendedDiscoveryItem: ExtendedDiscoveryItem, laborUnit: LaborUnits) {

  //   discoveryItemMapper.updateLabor2And3WithFixedFactors(extendedDiscoveryItem.laborValues, extendedDiscoveryItem.customLabor);

  //   return extendedDiscoveryItem.laborValues[laborUnit]

  // }
}

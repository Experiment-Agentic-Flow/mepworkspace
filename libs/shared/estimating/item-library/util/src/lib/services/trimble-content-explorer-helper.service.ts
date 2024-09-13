import { Injectable } from '@angular/core';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { AssemblyItemUi } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { DiscountOrigin, LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerHelperService {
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

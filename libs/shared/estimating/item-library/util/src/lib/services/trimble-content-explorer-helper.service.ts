import { Injectable } from '@angular/core';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { AssemblyItemUi } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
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
      isCompanyDefined: false,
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
      resultItem.isCompanyDefined = true;
    }

    if (foundExtendedAttributesItem?.itemProps.netPrice != null) {
      resultItem.netPrice = foundExtendedAttributesItem.itemProps.netPrice;
      resultItem.netPriceManuallyChanged = true;
      resultItem.discountMultiplier = resultItem.unitPrice ? resultItem.netPrice / resultItem.unitPrice : 1;
      resultItem.isCompanyDefined = true;
    }

    return resultItem;
  }

  updateCustomPropertiesForAssemblyItem(
    assemblyItem: AssemblyItemUi,
    foundExtendedAttributesItem: TrimbleContentListItem
  ): AssemblyItemUi {
    let resultItem: AssemblyItemUi = {
      ...assemblyItem,
    };

    if (foundExtendedAttributesItem?.itemProps.customLabor != null) {
      resultItem.labor = foundExtendedAttributesItem.itemProps.customLabor;
    }

    if (foundExtendedAttributesItem?.itemProps.discountMultiplier != null) {
      resultItem.price = assemblyItem.price
        ? assemblyItem.price * foundExtendedAttributesItem.itemProps.discountMultiplier
        : assemblyItem.price;
    }

    if (foundExtendedAttributesItem?.itemProps.netPrice != null) {
      resultItem.price = foundExtendedAttributesItem.itemProps.netPrice;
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
    const priceOrigin = extendedDiscoveryItem.isCompanyDefined ? PriceOrigin.CompanyDefined : null;
    const laborType = laborUnit;
    const isCompanyDefinedLabor =
      extendedDiscoveryItem.customLaborManuallyChanged && laborUnit === LaborUnits.TrimbleLabor;
    const laborOrigin = isCompanyDefinedLabor ? LaborOrigin.CompanyDefined : null;
    const laborHours = isCompanyDefinedLabor ? extendedDiscoveryItem.customLabor : baseContentItem.laborHours;

    const item: ContentItem = {
      ...baseContentItem,
      netPrice,
      priceOrigin,
      discountMultiplier,
      laborHours,
      laborType,
      laborOrigin,
    };
    return item;
  }
}

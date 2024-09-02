import { Injectable } from '@angular/core';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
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
      isPriceCompanyDefined: false,
      isLaborCompanyDefined: false,
    };

    if (foundExtendedAttributesItem?.itemProps.customLabor != null) {
      resultItem.customLabor = foundExtendedAttributesItem.itemProps.customLabor;
      resultItem.customLaborManuallyChanged = true;
      resultItem.isLaborCompanyDefined = true;
    }

    if (foundExtendedAttributesItem?.itemProps.discountMultiplier != null) {
      resultItem.discountMultiplier = foundExtendedAttributesItem.itemProps.discountMultiplier;
      resultItem.discountMultiplierManuallyChanged = true;
      resultItem.netPrice = resultItem.unitPrice
        ? resultItem.unitPrice * resultItem.discountMultiplier
        : resultItem.unitPrice;
      resultItem.isPriceCompanyDefined = true;
    }

    if (foundExtendedAttributesItem?.itemProps.netPrice != null) {
      resultItem.netPrice = foundExtendedAttributesItem.itemProps.netPrice;
      resultItem.netPriceManuallyChanged = true;
      resultItem.discountMultiplier = resultItem.unitPrice ? resultItem.netPrice / resultItem.unitPrice : 1;
      resultItem.isPriceCompanyDefined = true;
    }

    return resultItem;
  }
}

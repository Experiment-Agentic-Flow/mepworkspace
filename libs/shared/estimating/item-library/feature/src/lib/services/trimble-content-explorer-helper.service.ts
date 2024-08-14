import { Injectable } from '@angular/core';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { ExtendedDiscoveryItem, TrimbleContentListItem } from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerHelperService {
  calculateCustomProperties(topazData: DiscoveryItem, foundExtendedAttributesItem: TrimbleContentListItem): ExtendedDiscoveryItem  {
    let resultItem: ExtendedDiscoveryItem = {
      ...topazData,
      discountMultiplier: 1,
      netPrice: topazData.unitPrice,
      customLabor: (topazData.laborHours != null ? Number(topazData.laborHours) : topazData.laborHours), //laborHours is string in topaz
      extendedDataId: foundExtendedAttributesItem?.id,
      customLaborManuallyChanged: false,
      netPriceManuallyChanged: false,
      discountMultiplierManuallyChanged: false,
      priceOrigin: null
    };

    if(foundExtendedAttributesItem?.itemProps.customLabor){
      resultItem.customLabor = foundExtendedAttributesItem.itemProps.customLabor;
      resultItem.customLaborManuallyChanged = true;
    }

    if(foundExtendedAttributesItem?.itemProps.discountMultiplier){
      resultItem.discountMultiplier = foundExtendedAttributesItem.itemProps.discountMultiplier;
      resultItem.discountMultiplierManuallyChanged = true;
      resultItem.netPrice = resultItem.unitPrice * resultItem.discountMultiplier;
      resultItem.priceOrigin = PriceOrigin.CompanyDefined;
    }

    if(foundExtendedAttributesItem?.itemProps.netPrice){
      resultItem.netPrice = foundExtendedAttributesItem.itemProps.netPrice;
      resultItem.netPriceManuallyChanged = true;
      resultItem.discountMultiplier = resultItem.netPrice / resultItem.unitPrice;
      resultItem.priceOrigin = PriceOrigin.CompanyDefined;
    }

    return resultItem;
  }
}

import { inject, Injectable } from '@angular/core';
import { ContentItem, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { filter, switchMap, take } from 'rxjs/operators';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TrimbleContentListItem } from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { TopazComponentContentProvider } from './topaz-component-content-provider';

@Injectable({ providedIn: 'root' })
export class TrimbleLibraryContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = 'Trade Service';
  laborUnits = LaborUnits.TrimbleLabor;
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);
  private readonly topazComponentProvider = inject(TopazComponentContentProvider)

  getContentDetails(itemId: string): Observable<ContentItem> {
    const itemDetails$ = this.topazComponentProvider.getContentDetails(itemId);
    return itemDetails$.pipe(      
      switchMap((itemDetails) => {
        return this.setCustomProperties(itemId, itemDetails).then((updatedItem) => {
          return updatedItem;
        });
      })
    );
  }

  private setCustomProperties(
    itemId: string,
    contentItem: ContentItem,    
  ): Promise<ContentItem> {      
    this.trimbleContentExplorerApi.getExtendedData([itemId]);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerApi.extendedData$
        .pipe(
          filter((extendedData) => !!extendedData),
          take(1)
        )
        .subscribe((extendedData) => {
          const useCompanyDefinedValues = this.useCompanyDefinedValues(extendedData);
          const netPrice = useCompanyDefinedValues ? extendedData[0].itemProps.netPrice : contentItem.unitPrice;
          const discountMultiplier = useCompanyDefinedValues ? extendedData[0].itemProps.discountMultiplier : 1;
          const priceOrigin = useCompanyDefinedValues ? PriceOrigin.CompanyDefined : null;
       
          const item: ContentItem = {
            ...contentItem,
            netPrice,
            priceOrigin,
            discountMultiplier,
          };

          resolve(item);
        });
    });
  }

  private useCompanyDefinedValues(extendedData: TrimbleContentListItem[]): boolean {
    return (
      extendedData.length > 0 &&
      (extendedData[0].itemProps.netPriceManuallyChanged || extendedData[0].itemProps.discountMultiplierManuallyChanged)
    );
  }
}

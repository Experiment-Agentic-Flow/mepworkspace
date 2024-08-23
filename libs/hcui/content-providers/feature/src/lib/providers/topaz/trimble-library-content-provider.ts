import { inject, Injectable } from '@angular/core';
import { ContentItem, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';
import { filter, switchMap, take } from 'rxjs/operators';
import { TrimbleContentExplorerHelperService } from '../../../../../../../shared/estimating/item-library/feature/src/lib/services/trimble-content-explorer-helper.service';
import { TopazComponentContentProvider } from './topaz-component-content-provider';

@Injectable({ providedIn: 'root' })
export class TrimbleLibraryContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = 'Trade Service';
  laborUnits = LaborUnits.TrimbleLabor;
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);
  private readonly trimbleContentExplorerHelperService = inject(TrimbleContentExplorerHelperService);
  private readonly topazComponentProvider = inject(TopazComponentContentProvider);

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

  private setCustomProperties(itemId: string, contentItem: ContentItem): Promise<ContentItem> {
    this.trimbleContentExplorerApi.getExtendedData([itemId]);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerApi.extendedData$
        .pipe(
          filter((extendedData) => !!extendedData),
          take(1)
        )
        .subscribe((extendedData) => {
          var extendedDiscoveryItem = this.trimbleContentExplorerHelperService.calculateCustomProperties(
            contentItem as unknown as DiscoveryItem,
            extendedData[0]
          );

          const netPrice = extendedDiscoveryItem.netPrice;
          const discountMultiplier = extendedDiscoveryItem.discountMultiplier;
          const priceOrigin = extendedDiscoveryItem.isPriceCompanyDefined ? PriceOrigin.CompanyDefined : null;
          const customLabor = extendedDiscoveryItem.customLabor;
          const laborOrigin = extendedDiscoveryItem.isLaborCompanyDefined ? LaborOrigin.CompanyDefined : null;

          const item: ContentItem = {
            ...contentItem,
            netPrice,
            priceOrigin,
            discountMultiplier,
            customLabor,
            laborOrigin
          };

          resolve(item);
        });
    });
  }
}

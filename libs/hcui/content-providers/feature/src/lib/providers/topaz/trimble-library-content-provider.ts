import { inject, Injectable } from '@angular/core';
import { ContentItem, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { combineLatest, Observable } from 'rxjs';
import { filter, switchMap, take } from 'rxjs/operators';
import { TopazComponentContentProvider } from './topaz-component-content-provider';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({ providedIn: 'root' })
export class TrimbleLibraryContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  providerName = 'Trade Service';
  laborUnits = LaborUnits.TrimbleLabor;
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);
  private readonly trimbleContentExplorerHelperService = inject(TrimbleContentExplorerHelperService);
  private readonly topazComponentProvider = inject(TopazComponentContentProvider);
  private readonly estimatesApi = inject(EstimatesApi);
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
      combineLatest([this.trimbleContentExplorerApi.extendedData$, this.estimatesApi.selectedEstimate$])
        .pipe(
          filter(([extendedData, selectedEstimate]) => !!extendedData && !!selectedEstimate),
          take(1)
        )
        .subscribe(([extendedData, selectedEstimate]) => {
          const extendedDiscoveryItem = this.trimbleContentExplorerHelperService.calculateCustomProperties(
            contentItem as unknown as DiscoveryItem,
            extendedData[0]
          );

          const item = this.trimbleContentExplorerHelperService.configureContentItem(contentItem, extendedDiscoveryItem, selectedEstimate.laborUnits);
          resolve(item);
        });
    });
  }
}

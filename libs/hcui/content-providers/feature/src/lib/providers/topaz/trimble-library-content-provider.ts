import { inject, Injectable } from '@angular/core';
import { ContentItem, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { Observable } from 'rxjs';
import { switchMap, withLatestFrom } from 'rxjs/operators';
import { TopazComponentContentProvider } from './topaz-component-content-provider';

@Injectable({ providedIn: 'root' })
export class TrimbleLibraryContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);
  private readonly topazComponentProvider = inject(TopazComponentContentProvider);
  private readonly estimateApi = inject(EstimatesApi);

  getContentDetails(itemId: string): Observable<ContentItem> {
    const itemDetails$ = this.topazComponentProvider.getContentDetails(itemId);
    return itemDetails$.pipe(
      withLatestFrom(this.estimateApi.laborUnits$),
      switchMap(([itemDetails, laborUnit]) => {
        return this.trimbleContentExplorerApi
          .updateContentItemsWithCustomProperties([itemDetails], laborUnit)
          .then((updatedItem) => {
            return updatedItem[0];
          });
      })
    );
  }
}

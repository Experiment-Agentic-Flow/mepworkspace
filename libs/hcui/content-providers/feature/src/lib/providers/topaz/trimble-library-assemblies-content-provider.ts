import { inject, Injectable } from '@angular/core';
import { Assembly, ContentItem, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { Observable, switchMap, withLatestFrom } from 'rxjs';
import { AssembliesContentProvider } from './assemblies-content-provider';

@Injectable({ providedIn: 'root' })
export class TrimbleLibraryAssembliesContentProvider implements ContentProvider<Assembly> {
  providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
  private readonly assembliesContentProvider = inject(AssembliesContentProvider);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);

  getContentDetails(assemblyId: string): Observable<ContentItem> {
    const itemDetails$ = this.assembliesContentProvider.getContentDetails(assemblyId);

    return itemDetails$.pipe(
      withLatestFrom(this.estimateApi.laborUnits$),
      switchMap(([item, laborUnit]) => {
        return this.trimbleContentExplorerApi
          .updateContentItemsWithCustomProperties(item.children, laborUnit)
          .catch(() => Promise.reject())
          .then((updatedChildren) => {
            return {
              ...item,
              children: updatedChildren,
            };
          });
      })
    );
  }
}

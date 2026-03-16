import { inject, Injectable } from '@angular/core';
import { ContentItem, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { Observable, switchMap, withLatestFrom } from 'rxjs';
import { SeededWorkbenchAssembliesContentProvider } from './seeded-workbench-assemblies-content-provider';

@Injectable({ providedIn: 'root' })
export class TrimbleLibrarySeededWorkbenchAssembliesContentProvider implements ContentProvider {
  providerKey = SEEDED_WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
  private readonly seededWorkbenchAssembliesContentProvider = inject(SeededWorkbenchAssembliesContentProvider);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);

  getContentDetails(assemblyId: string): Observable<ContentItem> {
    const itemDetails$ = this.seededWorkbenchAssembliesContentProvider.getContentDetails(assemblyId);

    return this.updateDetailsWithCustomProperties(itemDetails$);
  }

  private updateDetailsWithCustomProperties(itemDetails$: Observable<ContentItem>): Observable<ContentItem> {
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

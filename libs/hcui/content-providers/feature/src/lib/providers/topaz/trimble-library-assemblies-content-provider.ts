import { inject, Injectable } from '@angular/core';
import { Assembly, ContentItem, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { Observable, switchMap, withLatestFrom } from 'rxjs';
import { AssembliesContentProvider } from './assemblies-content-provider';
import { WorkbenchAssembliesContentProvider } from '../workbench-assemblies/workbench-assemblies-content-provider';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../content-providers-flags';

@Injectable({ providedIn: 'root' })
export class TrimbleLibraryAssembliesContentProvider implements ContentProvider<Assembly> {
  providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
  private readonly assembliesContentProvider = inject(AssembliesContentProvider);
  private readonly workbenchAssembliesContentProvider = inject(WorkbenchAssembliesContentProvider);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly trimbleContentExplorerApi = inject(TrimbleContentExplorerApi);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  getContentDetails(assemblyId: string): Observable<ContentItem> {
    const isMigrateAssemblyEnabled = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_MigrateAssemblies);
    
    const itemDetails$ = isMigrateAssemblyEnabled()
      ? this.workbenchAssembliesContentProvider.getAssemblySeededDetails(assemblyId)
      : this.assembliesContentProvider.getContentDetails(assemblyId);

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

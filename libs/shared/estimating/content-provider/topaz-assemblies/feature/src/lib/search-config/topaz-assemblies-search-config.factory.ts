import { Inject, Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AssemblySearchAdapterFactory } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import {
  TOPAZ_ASSEMBLIES_PROVIDER_KEY,
  TopazAssembliesProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ContentFilterFactory } from './content-filters/content-filter.factory';
import { AssemblyLibrarySearchAdapterFactory } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../content-provider-flags';
import { DetailsColumnsFactory } from './columns/details-columns/details-columns.factory';

@Injectable({ providedIn: 'root' })
export class TopazAssembliesSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private assemblySearchAdapterFactory: AssemblySearchAdapterFactory,
    private assemblyLibrarySearchAdapterFactory: AssemblyLibrarySearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private detailsColumnsFactory: DetailsColumnsFactory,
    private contentFilterFactory: ContentFilterFactory,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(provider: TopazAssembliesProvider): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(),
      this.detailsColumnsFactory.getColumns(),
    ]).pipe(
      map(([providerName, columns, detailsColumns]) => {
        const isMigrateAssemblyEnabled = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_MigrateAssemblies);
        const filters = this.contentFilterFactory.getFilters(provider);
        //HON-34595 Pass the region from the search config factory once feature is enabled and Topaz adapter is deprecated
        const region = filters.find((x) => x.property === 'Continent').values[0];
        const config = {
          searchAdapter: isMigrateAssemblyEnabled()
            ? this.assemblyLibrarySearchAdapterFactory.createTrimbleAssemblyAdapter(region, 'orderKey')
            : this.assemblySearchAdapterFactory.createAdapter(filters),
          providerName,
          providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
                detailsOptions: createGridOptions({ columns: detailsColumns }),
              },
            },
          },
        } as ContentSearchProviderConfig;

        return config;
      }),
      take(1)
    );
    return config$;
  }
}

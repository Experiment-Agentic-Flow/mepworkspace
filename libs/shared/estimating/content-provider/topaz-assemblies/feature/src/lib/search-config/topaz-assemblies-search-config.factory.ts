import { Inject, Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AssemblySearchAdapterFactory } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ContentFilterFactory } from './content-filters/content-filter.factory';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { AssemblyPropertyFilter } from '@hcworkspace/shared/content/provider/topaz/assemblies/model';

@Injectable({ providedIn: 'root' })
export class TopazAssembliesSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private assemblySearchAdapterFactory: AssemblySearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private contentFilterFactory: ContentFilterFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(provider: TopazComponentProvider): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(),
    ]).pipe(
      map(([providerName, columns]) => {
        const filters = this.contentFilterFactory.getFilters(provider)
        const config = {
          searchAdapter: this.assemblySearchAdapterFactory.createAdapter(filters),
          providerName,
          providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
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

import { Inject, Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { forkJoin, Observable, of} from 'rxjs';
import { map, take} from 'rxjs/operators';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService} from '@ngneat/transloco';
import { ColumnFactory } from './columns/column.factory';
import { featureScopeName } from '../transloco.scope';
import {
  DiscoverySearchAdapterFactory
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { SxuiResultFilterFactory } from './result-filters/results-filter.factory';
import { SxuiSourceFilterFactory } from "./source-filters/source-filter.factory";

@Injectable({
  providedIn: 'root',
})
export class SxSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private adapterFactory: DiscoverySearchAdapterFactory,
    private resultFilterFactory: SxuiResultFilterFactory,
    private sourceFilterFactory: SxuiSourceFilterFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfigs(): Observable<ContentSearchProviderConfig[]> {
    return forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(),
      this.resultFilterFactory.getFilterCategories(),
      of(this.sourceFilterFactory.getFilters()),
    ]).pipe(
      map(([providerName, columns, resultFilters, sourceFilters]) => {
        const config = {
          searchAdapter: this.adapterFactory.createAdapter(sourceFilters, resultFilters),
          providerName,
          providerKey: 'BuildingData',
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
              },
            },
          },
        } as ContentSearchProviderConfig;

        return [config];
      }),
      take(1)
    );
  }
}

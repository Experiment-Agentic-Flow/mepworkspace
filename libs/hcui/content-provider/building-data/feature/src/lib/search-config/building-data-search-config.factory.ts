import { Inject, Injectable } from '@angular/core';
import { BuildingDataSearchAdapter } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { BUILDING_DATA_PROVIDER_KEY } from '@hcworkspace/hcui/content-provider/building-data/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';

@Injectable({ providedIn: 'root' })
export class BuildingDataSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private searchAdapter: BuildingDataSearchAdapter,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(): Observable<ContentSearchProviderConfig> {
    return forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(),
    ]).pipe(
      map(([providerName, columns]) => {
        const config = {
          searchAdapter: this.searchAdapter,
          providerName,
          providerKey: BUILDING_DATA_PROVIDER_KEY,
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
  }
}

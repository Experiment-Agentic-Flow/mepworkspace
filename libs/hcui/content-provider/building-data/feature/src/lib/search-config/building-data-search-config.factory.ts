import { Inject, Injectable } from '@angular/core';
import { BuildingDataSearchAdapter } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { BUILDING_DATA_PROVIDER_KEY } from '@hcworkspace/hcui/content-provider/building-data/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take, tap } from 'rxjs/operators';
import { ColumnFactory } from './column.factory';
import { featureScopeName } from '../transloco.scope';

@Injectable({ providedIn: 'root' })
export class BuildingDataSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private itemLibrarySearchAdapter: BuildingDataSearchAdapter,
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
          searchAdapter: this.itemLibrarySearchAdapter,
          providerName,
          providerKey: BUILDING_DATA_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                columnDefinitions: columns,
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

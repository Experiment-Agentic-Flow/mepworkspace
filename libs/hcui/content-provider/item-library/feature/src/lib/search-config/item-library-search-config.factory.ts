import { Inject, Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchAdapter } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { ITEM_LIBRARY_PROVIDER_KEY } from '@hcworkspace/hcui/content-provider/item-library/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';

@Injectable({ providedIn: 'root' })
export class ItemLibrarySearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private itemLibrarySearchAdapter: ItemLibrarySearchAdapter,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(
    isUKLicence: boolean,
    isCHLicence: boolean,
    industry: DiscriminatorIndustry
  ): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(isUKLicence, isCHLicence, industry),
    ]).pipe(
      map(([providerName, columns]) => {
        const config = {
          searchAdapter: this.itemLibrarySearchAdapter,
          providerName,
          providerKey: ITEM_LIBRARY_PROVIDER_KEY,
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

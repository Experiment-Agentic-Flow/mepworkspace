import { Inject, Injectable } from '@angular/core';
import {
  LUCKINS_PROVIDER_KEY,
  LuckinsComponentProvider,
  LUCKINS_IGH_PROVIDER_KEY,
} from '@hcworkspace/hcui/content-provider/luckins/model';
import { LuckinsIghSearchAdapter, LuckinsSearchAdapter } from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: 'root' })
export class LuckinsSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private luckinsSearchAdapter: LuckinsSearchAdapter,
    private luckinsIGHSearchAdapter: LuckinsIghSearchAdapter,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(provider: LuckinsComponentProvider): Observable<ContentSearchProviderConfig> {
    return forkJoin([
      this.getProviderName(provider),
      this.columnFactory.getColumns(provider),
    ]).pipe(
      map(([providerName, columns]) => {
        const config = {
          searchAdapter: undefined,
          providerName,
          providerKey: undefined,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
              },
            },
          },
        };

        if (provider === LuckinsComponentProvider.Luckins) {
          config.searchAdapter = this.luckinsSearchAdapter;
          config.providerKey = LUCKINS_PROVIDER_KEY;
        } else {
          config.searchAdapter = this.luckinsIGHSearchAdapter;
          config.providerKey = LUCKINS_IGH_PROVIDER_KEY;
        }

        return config as ContentSearchProviderConfig;
      }),
      take(1)
    );
  }

  private getProviderName(provider: LuckinsComponentProvider) {
    const nameTranslationKey = provider[0].toLocaleLowerCase() + provider.slice(1);
    return this.translocoService
      .selectTranslate(`providers.${nameTranslationKey}`, {}, this.translationScope)
      .pipe(take(1));
  }
}

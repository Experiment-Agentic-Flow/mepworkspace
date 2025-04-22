import { Inject, Injectable, Signal } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ListManagementSearchAdapterFactory } from '@hcworkspace/shared/content/list-management/data-access';
import { FAVORITE_LISTS_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/model';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../favorite-lists-flags';

@Injectable({ providedIn: 'root' })
export class FavoriteListsSearchConfigFactory {
  private translationScope: ProviderScope | undefined;
  private readonly FAVORITES_CATEGORY = 'Estimating:Favorites';
  private readonly featureUserDefinedOrder: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_UserDefinedOrder);

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private listManagementSearchAdapterFactory: ListManagementSearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(region: Region, sourceFilters: string[] = []): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.translocoService.selectTranslate('beginYourSearchTextTitle', {}, this.translationScope).pipe(take(1)),
      this.translocoService.selectTranslate('beginYourSearchTextMessage', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(),
    ]).pipe(
      map(([providerName, beginYourSearchTextTitle, beginYourSearchTextMessage, columns]) => {
        const listCategories = [this.FAVORITES_CATEGORY, region];
        const config = {
          searchAdapter: this.listManagementSearchAdapterFactory.createAdapter(
            listCategories,
            sourceFilters,
            undefined,
            this.featureUserDefinedOrder() ? 'orderKey' : null
          ),
          providerName,
          providerKey: FAVORITE_LISTS_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns }),
                beginYourSearchTextTitle,
                beginYourSearchTextMessage,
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

import { Inject, Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ListManagementSearchAdapterFactory } from '@hcworkspace/shared/content/list-management/data-access';
import { FAVORITE_LISTS_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/model';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Injectable({ providedIn: 'root' })
export class FavoriteListsSearchConfigFactory {
  private translationScope: ProviderScope | undefined;
  private readonly FAVORITES_CATEGORY = 'Estimating:Favorites';

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private listManagementSearchAdapterFactory: ListManagementSearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private authenticateApi: AuthenticateApi,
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
        const gridStoreKey = `favorite-lists-content-search-grid-user-state-${this.authenticateApi.userId()}`;
        const config = {
          searchAdapter: this.listManagementSearchAdapterFactory.createAdapter(
            listCategories,
            sourceFilters,
            undefined,
            'orderKey',
          ),
          providerName,
          providerKey: FAVORITE_LISTS_PROVIDER_KEY,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ 
                  columns,
                  stateStoring: {
                      enabled: true,
                      type: 'custom',
                      customSave: (state) => {
                        this.customSave(state, gridStoreKey);
                      },
                      customLoad: () => {
                        return this.customLoad(gridStoreKey);
                      },
                    },
               }),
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

  private customLoad(gridStoreKey: string): any {
    const storedState = localStorage.getItem(gridStoreKey);
    const state = JSON.parse(storedState);
    if (state) delete state.pageIndex; // Delete pageIndex for the users that have it stored already to avoid issues with pagination
    return state;
  };

  private customSave(state: any, gridStoreKey: string) {
    state.selectedRowKeys = []; // Empties selected row keys before state is saved
    localStorage.setItem(gridStoreKey, JSON.stringify(state));
  };
}

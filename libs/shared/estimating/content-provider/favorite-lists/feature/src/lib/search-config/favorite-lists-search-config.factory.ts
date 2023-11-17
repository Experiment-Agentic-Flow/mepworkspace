import { Inject, Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ListManagementSearchAdapterFactory } from '@hcworkspace/shared/content/list-management/data-access';
import {
  FavoriteListsProvider,
  FAVORITE_LISTS_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/favorite-lists/model';
import { ListCategoriesFactory } from './list-categories/list-categories.factory';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

@Injectable({ providedIn: 'root' })
export class FavoriteListsSearchConfigFactory {
  private translationScope: ProviderScope | undefined;

  constructor(
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[],
    private listManagementSearchAdapterFactory: ListManagementSearchAdapterFactory,
    private translocoService: TranslocoService,
    private columnFactory: ColumnFactory,
    private listCategoriesFactory: ListCategoriesFactory
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  getSearchConfig(provider: FavoriteListsProvider): Observable<ContentSearchProviderConfig> {
    const config$ = forkJoin([
      this.translocoService.selectTranslate('providerName', {}, this.translationScope).pipe(take(1)),
      this.translocoService.selectTranslate('beginYourSearchTextTitle', {}, this.translationScope).pipe(take(1)),
      this.translocoService.selectTranslate('beginYourSearchTextMessage', {}, this.translationScope).pipe(take(1)),
      this.columnFactory.getColumns(),
    ]).pipe(
      map(([providerName, beginYourSearchTextTitle, beginYourSearchTextMessage, columns]) => {
        const listCategories = this.listCategoriesFactory.getListCategories(provider);
        const config = {
          searchAdapter: this.listManagementSearchAdapterFactory.createAdapter(listCategories, this.listItemResolver),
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

  listItemResolver(listItem: ContentListItem) {
    return {
      id: listItem.id,
      catalogNumber: listItem.itemProps.catalogNumber,
      description: listItem.description,
      size: listItem.itemProps.size,
      itemType: listItem.itemProps.itemType,
      manufacturer: listItem.itemProps.manufacturerName,
      source: listItem.source,
      sourceId: listItem.sourceIdentifier
    };
  }
}

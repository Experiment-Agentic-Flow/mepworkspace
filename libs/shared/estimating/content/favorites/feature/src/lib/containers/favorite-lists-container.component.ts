import { Component, Inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { toObservable } from '@angular/core/rxjs-interop';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { map, switchMap } from 'rxjs/operators';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { FavoriteItemsGridColumnDefinition } from '../grid-config/favorite-list-items-grid-column-definition';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { FAVORITE_LIST_SEARCH_CONFIGS } from '../tokens/token';
import { Region } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FavoriteListsContainerComponent {
  contentListOptions$: Observable<ContentListOptions>;
  searchConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private applicationSettingsApi: ApplicationSettingsApi,
    private favoriteItemsGridColumnDefinition: FavoriteItemsGridColumnDefinition,
    private authenticateApi: AuthenticateApi,
    @Inject(FAVORITE_LIST_SEARCH_CONFIGS)
    private searchConfigsFactory: (region: Region) => Observable<ContentSearchProviderConfig[]>
  ) {
    this.contentListOptions$ = toObservable(this.applicationSettingsApi.region).pipe(
      takeUntilDestroyed(),
      switchMap((region) =>
        this.searchConfigsFactory(region).pipe(
          map((searchConfigs) =>
            createContentListOptions({
              scope: FEATURE_SCOPE_IDENTIFIER,
              categories: [FEATURE_SCOPE_IDENTIFIER, region],
              listItemOptions: {
                isCreateItemEnabled: signal(false),
                isAddItemEnabled: signal(true),
                columnOptions: this.favoriteItemsGridColumnDefinition.getColumns(),
                searchConfigs,
                storageKey: `favorite-lists-content-search-grid-user-state-${this.authenticateApi.userId()}`,
              },
            })
          )
        )
      )
    );
  }
}

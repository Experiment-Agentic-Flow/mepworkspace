import { Component, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { map, switchMap } from 'rxjs/operators';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { FavoriteItemsGridColumnDefinition } from '../grid-config/favorite-list-items-grid-column-definition';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { FavoriteListsApi } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/api';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
  standalone: false,
})
export class FavoriteListsContainerComponent {
  contentListOptions$: Observable<ContentListOptions>;
  searchConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private applicationSettingsApi: ApplicationSettingsApi,
    private favoriteItemsGridColumnDefinition: FavoriteItemsGridColumnDefinition,
    private authenticateApi: AuthenticateApi,
    private favoriteListsApi: FavoriteListsApi,
  ) {
    this.contentListOptions$ = toObservable(this.applicationSettingsApi.region).pipe(
      switchMap(( region ) =>
        this.favoriteListsApi.getSearchConfig( region, []).pipe(
          map((searchConfig) => 
            createContentListOptions({
              scope: FEATURE_SCOPE_IDENTIFIER,
              categories: [FEATURE_SCOPE_IDENTIFIER, region], 
              listItemOptions: {
                isCreateItemEnabled: signal(false),
                isAddItemEnabled: signal(true),
                columnOptions: this.favoriteItemsGridColumnDefinition.getColumns(),
                searchConfigs: [searchConfig],
                storageKey: `favorite-lists-content-search-grid-user-state-${this.authenticateApi.userId()}`,
              },
            })
          )
        )
      )
    );
  }
}

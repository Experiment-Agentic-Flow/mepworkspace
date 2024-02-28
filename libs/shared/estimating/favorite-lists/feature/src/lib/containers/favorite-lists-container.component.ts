import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map, switchMap } from 'rxjs/operators';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { FavoriteItemsGridColumnDefinition } from '../grid-config/favorite-list-items-grid-column-definition';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
})
export class FavoriteListsContainerComponent {
  contentListOptions$: Observable<ContentListOptions>;

  private scope = 'Favorites';

  constructor(
    private stateService: StateService,
    private favoriteItemsGridColumnDefinition: FavoriteItemsGridColumnDefinition
  ) {
    this.contentListOptions$ = this.stateService.applicationSettings$.pipe(
      takeUntilDestroyed(),
      switchMap((applicationSettings) => {
        return this.stateService.getSearchConfigs().pipe(
          map((searchConfigs) => {
            const options = createContentListOptions({
              scope: this.scope,
              categories: [this.scope, applicationSettings.region],
              listItemOptions: {
                isCreateItemEnabled: false,
                isAddItemToListEnabled: true,
                columnOptions: this.favoriteItemsGridColumnDefinition.getColumns(),
                searchConfigs: searchConfigs,
              },
            });
            return options;
          })
        );
      })
    );
  }
}

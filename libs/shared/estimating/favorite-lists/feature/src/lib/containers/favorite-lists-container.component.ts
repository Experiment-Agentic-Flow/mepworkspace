import { Component, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map, switchMap } from 'rxjs/operators';
import { ContentListOptions, createContentListOptions } from '@hcworkspace/shared/content/list-management/model';
import { FavoriteItemsGridColumnDefinition } from '../grid-config/favorite-list-items-grid-column-definition';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../favorite-lists-flags';

@Component({
  selector: 'mep-favorite-lists-container',
  templateUrl: './favorite-lists-container.component.html',
  styleUrls: ['./favorite-lists-container.component.scss'],
  standalone: false
})
export class FavoriteListsContainerComponent {
  contentListOptions$: Observable<ContentListOptions>;

  constructor(
    private stateService: StateService,
    private favoriteItemsGridColumnDefinition: FavoriteItemsGridColumnDefinition,
    private featureFlagsApi: FeatureFlagsApi,
  ) {
    this.contentListOptions$ = this.stateService.applicationSettings$.pipe(
      takeUntilDestroyed(),
      switchMap((applicationSettings) => {
        return this.stateService.getSearchConfigs().pipe(
          map((searchConfigs) => {
            const options = createContentListOptions({
              scope: FEATURE_SCOPE_IDENTIFIER,
              categories: [FEATURE_SCOPE_IDENTIFIER, applicationSettings.region],
              listItemOptions: {
                isCreateItemEnabled: signal(false),
                isAddItemEnabled: signal(true),
                columnOptions: this.favoriteItemsGridColumnDefinition.getColumns(),
                searchConfigs: searchConfigs,
                isReorderingEnabled: this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_UserDefinedOrder),
              },
            });
            return options;
          })
        );
      })
    );
  }
}

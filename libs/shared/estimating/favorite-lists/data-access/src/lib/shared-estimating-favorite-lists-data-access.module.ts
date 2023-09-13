import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoriteListsFacade } from './+state/favorite-lists.facade';
import { StoreModule } from '@ngrx/store';
import * as fromFavoriteLists from './+state/favorite-lists.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromFavoriteLists.FAVORITE_LISTS_FEATURE_KEY, fromFavoriteLists.reducer, {
      initialState: fromFavoriteLists.initialState,
      metaReducers: [fromFavoriteLists.clearFeatureState],
    }),
  ],
  providers: [FavoriteListsFacade],
})
export class SharedEstimatingFavoriteListsDataAccessModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';

import { FavoriteListsFacade } from './+state/favorite-lists.facade';
import * as fromFavoriteLists from './+state/favorite-lists.reducer';
import { EffectsModule } from '@ngrx/effects';
import { FavoriteListsEffects } from './+state/favorite-lists.effects';
import { FavoriteListsService } from './services/favorite-lists.service';


@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromFavoriteLists.FAVORITE_LISTS_FEATURE_KEY, fromFavoriteLists.reducer, {
      initialState: fromFavoriteLists.initialState, metaReducers: [fromFavoriteLists.clearFeatureState] }
    ),
    EffectsModule.forFeature([FavoriteListsEffects]),
  ],
  providers: [FavoriteListsFacade, FavoriteListsService],
})

export class SharedEstimatingFavoriteListsDataAccessModule {}

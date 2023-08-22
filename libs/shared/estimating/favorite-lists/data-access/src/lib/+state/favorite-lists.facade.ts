import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoriteListsPartialState } from './favorite-lists.reducer';
import { favoriteListsQuery } from './favorite-lists.selectors';

@Injectable({
  providedIn: 'root',
})
export class FavoriteListsFacade {
  constructor(protected store: Store<FavoriteListsPartialState>) {}

  activeIndustry$ = this.store.select(favoriteListsQuery.getActiveIndustry);

  industrySelected(industry: string) {
    this.store.dispatch(FavoriteListsActions.industrySelected({ industry }));
  }

  clearState(){
    this.store.dispatch(FavoriteListsActions.clearState());
  }
}

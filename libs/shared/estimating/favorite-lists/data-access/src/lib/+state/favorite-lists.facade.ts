import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoriteListsPartialState } from './favorite-lists.reducer';
import { favoriteListsQuery } from './favorite-lists.selectors';
import { FavoritesFolder } from '../models/favorites-folder';

@Injectable()
export class FavoriteListsFacade {
  constructor(protected store: Store<FavoriteListsPartialState>) {}

  activeIndustry$ = this.store.select(favoriteListsQuery.getActiveIndustry);
  folders$ = this.store.select(favoriteListsQuery.getFolders);
  expandedFoldersKeys$ = this.store.select(favoriteListsQuery.getExpandedFoldersKeys);
  selectedFolder$ = this.store.select(favoriteListsQuery.getSelectedFolder);

  industrySelected(industry: string) {
    this.store.dispatch(FavoriteListsActions.industrySelected({ industry }));
  }

  clearState(){
    this.store.dispatch(FavoriteListsActions.clearState());
  }

  loadFolders(activeIndustry: string) {
    this.store.dispatch(FavoriteListsActions.loadFolders({ activeIndustry }));
  }

  addExpandedFolderKey(folderKey: string) {
    this.store.dispatch(FavoriteListsActions.addExpandedFolderKey({ folderKey }));
  }

  removeExpandedFolderKey(folderKey: string) {
    this.store.dispatch(FavoriteListsActions.removeExpandedFolderKey({ folderKey }));
  }

  selectedFolderChanged(selectedFolder: FavoritesFolder, activeIndustry: string) {
    this.store.dispatch(FavoriteListsActions.selectFolder({ selectedFolder, activeIndustry }));
  }
}

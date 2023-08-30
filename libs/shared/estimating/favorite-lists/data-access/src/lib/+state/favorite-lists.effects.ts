import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import * as FavoriteListsActions from './favorite-lists.actions';
import { FavoriteListsService } from '../services/favorite-lists.service';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable()
export class FavoriteListsEffects {
  constructor(
    private readonly actions$: Actions,
    private toastService: ToastService,
    private favoriteListsService: FavoriteListsService
  ) {}

  loadFolders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FavoriteListsActions.loadFolders),
      switchMap((action) =>
        this.favoriteListsService.loadFolders(action.activeIndustry).pipe(
          map((folders) => {  
            return FavoriteListsActions.loadFoldersSuccess({ loadedFolders: folders });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(FavoriteListsActions.loadFoldersFailure({ error }));
          })
        )
      )
    )
  );
}

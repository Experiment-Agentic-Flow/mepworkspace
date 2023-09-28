import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ContentListManagementActions from './content-list-management.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ContentListManagementService } from '../services/content-list-management.service';

@Injectable()
export class ContentListManagementEffects {
  constructor(private readonly actions$: Actions, private contentListManagementService: ContentListManagementService) {}

  categoriesUpdated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.categoriesUpdated),
      switchMap((action) =>
        this.contentListManagementService.loadLists(action.categories).pipe(
          map((contentLists) => {
            return ContentListManagementActions.loadListsSuccess({
              loadedContentLists: contentLists,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.loadListsFailure());
          })
        )
      )
    )
  );

  listsLoaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.loadLists),
      switchMap((action) =>
        this.contentListManagementService.loadLists(action.categories, action.parentId).pipe(
          map((contentLists) => {
            return ContentListManagementActions.loadListsSuccess({
              loadedContentLists: contentLists,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.loadListsFailure());
          })
        )
      )
    )
  );

  contentListAdded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.contentListAdded),
      switchMap((action) =>
        this.contentListManagementService.addContentList(action.categories, action.contentList).pipe(
          map((contentList) => {
            return ContentListManagementActions.contentListAddedSuccess({
              contentList: contentList,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.contentListAddedFailure());
          })
        )
      )
    )
  );

  selectedContentListUpdated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.selectedContentListUpdated),
      switchMap((action) =>
        this.contentListManagementService.loadItems(action.selectedContentList.id).pipe(
          map((items) => {
            return ContentListManagementActions.loadItemsSuccess({
              loadedItems: items,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.loadItemsFailure());
          })
        )
      )
    )
  );
}

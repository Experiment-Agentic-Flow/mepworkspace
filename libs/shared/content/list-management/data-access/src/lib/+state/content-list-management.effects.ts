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
          map((lists) => {
            return ContentListManagementActions.listsLoadedSuccess({
              loadedLists: lists,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.listsLoadedFailure());
          })
        )
      )
    )
  );

  listsLoaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listsLoaded),
      switchMap((action) =>
        this.contentListManagementService.loadLists(action.categories, action.parentId).pipe(
          map((lists) => {
            return ContentListManagementActions.listsLoadedSuccess({
              loadedLists: lists,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.listsLoadedFailure());
          })
        )
      )
    )
  );

  listAdded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listAdded),
      switchMap((action) =>
        this.contentListManagementService.addContentList(action.categories, action.list).pipe(
          map((list) => {
            return ContentListManagementActions.listAddedSuccess({
              list: list,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.listAddedFailure());
          })
        )
      )
    )
  );

  listSelected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listSelected),
      switchMap((action) =>
        this.contentListManagementService.loadItems(action.selectedList.id).pipe(
          map((items) => {
            return ContentListManagementActions.itemsLoadedSuccess({
              loadedItems: items,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.itemsLoadedFailure());
          })
        )
      )
    )
  );

  listDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listDeleted),
      switchMap((action) =>
        this.contentListManagementService.deleteList(action.listId).pipe(
          map((lists) => {
            return ContentListManagementActions.listDeletedSuccess({
              updatedLists: lists,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.listDeletedFailure());
          })
        )
      )
    )
  );
}

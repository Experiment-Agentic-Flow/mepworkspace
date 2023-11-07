import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ContentListManagementActions from './content-list-management.actions';
import * as ContentListSelectors from './content-list-management.selectors';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { ContentListManagementService } from '../services/content-list-management.service';
import { Store } from '@ngrx/store';
import { ErrorMessage, MoveListResponse } from '@hcworkspace/shared/content/list-management/model';

@Injectable()
export class ContentListManagementEffects {
  constructor(
    private readonly actions$: Actions,
    private store: Store,
    private contentListManagementService: ContentListManagementService
  ) {}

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
          map(() => {
            return ContentListManagementActions.listDeletedSuccess();
          }),
          catchError(() => {
            return of(ContentListManagementActions.listDeletedFailure());
          })
        )
      )
    )
  );

  listMoved$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listMoved),
      switchMap((action) =>
        this.contentListManagementService.moveList(action.sourceListId, action.destinationListId).pipe(
          map(() => {
            return ContentListManagementActions.listMovedSuccess();
          }),
          catchError((serviceError) => {
            const errorResponse = serviceError.error as MoveListResponse;
            if (errorResponse?.error === ErrorMessage.ListWithSameDescriptionAlreadyExists) {
              return of(ContentListManagementActions.listMovedDuplicateNameFailure());
            }
            return of(ContentListManagementActions.listMovedFailure());
          })
        )
      )
    )
  );

  listsReloaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listDeletedSuccess, ContentListManagementActions.listMovedSuccess),
      withLatestFrom(this.store.select(ContentListSelectors.contentListManagementQuery.getCategories)),
      switchMap(([_, categories]) =>
        this.contentListManagementService.loadLists(categories).pipe(
          map((lists) => {
            return ContentListManagementActions.listsReloadedSuccess({
              loadedLists: lists,
            });
          }),
          catchError(() => {
            return of(ContentListManagementActions.listsReloadedFailure());
          })
        )
      )
    )
  );
}

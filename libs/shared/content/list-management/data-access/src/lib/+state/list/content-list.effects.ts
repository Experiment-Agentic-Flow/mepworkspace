import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ContentListActions from './content-list.actions';
import * as ContentListSelectors from './content-list.selectors';
import * as ContextActions from '../context/context.actions';
import * as ContextSelectors from '../context/context.selectors';
import { catchError, filter, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { Observable, forkJoin, of, race } from 'rxjs';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { Store } from '@ngrx/store';
import { ErrorMessage, UpdateResponse } from '@hcworkspace/shared/content/list-management/model';

@Injectable()
export class ContentListEffects {
  constructor(
    private readonly actions$: Actions,
    private store: Store,
    private contentListManagementService: ContentListManagementService
  ) {}

  loadLists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.loadLists, ContentListActions.listDeletedSuccess, ContentListActions.listMovedSuccess),
      withLatestFrom(
        this.store.select(ContentListSelectors.getContentListTreeStatesByCategory),
        this.store.select(ContentListSelectors.getCategories),
        this.store.select(ContentListSelectors.getExpandedListIds),
        this.store.select(ContextSelectors.getIsSanitizedContentShown)
      ),
      switchMap(([_, contentListTreeStatesByCategory, categories, expandedListIds, isSanitizedContentShown]) => {
        const loadListsCalls: Observable<any>[] = [];
        loadListsCalls.push(
          this.contentListManagementService.loadLists(categories, undefined, isSanitizedContentShown)
        );
        //try to get expanded lists from the store if the current state was not reset(loadLists action was not dispatched)
        const expandedLists =
          expandedListIds?.length > 0
            ? expandedListIds
            : contentListTreeStatesByCategory[categories.join()]?.expandedListIds;
        if (expandedLists) {
          expandedLists.forEach((id) =>
            loadListsCalls.push(this.contentListManagementService.loadLists(categories, id, isSanitizedContentShown))
          );
        }
        return forkJoin(loadListsCalls);
      }),
      map((resultsArray) => {
        return ContentListActions.expandedListsLoadedSuccess({
          loadedLists: [].concat(...resultsArray),
        });
      }),
      catchError(() => {
        return of(ContentListActions.listsLoadedFailure());
      })
    )
  );

  showSanitizedList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContextActions.showSanitizedContent),
      withLatestFrom(this.store.select(ContentListSelectors.getCategories)),
      switchMap(([_, categories]) => {
        return this.contentListManagementService.loadLists(categories, undefined, true).pipe(
          map((lists) => {
            return ContentListActions.sanitizedListsLoadedSuccess({
              loadedLists: lists,
            });
          }),
          catchError(() => {
            return of(ContentListActions.sanitizedListsLoadedFailure());
          })
        );
      })
    )
  );

  sanitizedListsLoadedSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.sanitizedListsLoadedSuccess),
      filter((action) => action.loadedLists.length > 0 && action.loadedLists[0].hasChildren),
      withLatestFrom(this.store.select(ContentListSelectors.getCategories)),
      switchMap(([action, categories]) => {
        return this.contentListManagementService.loadLists(categories, action.loadedLists[0].id, true).pipe(
          map((lists) => {
            return ContentListActions.sanitizedListsLoadedSuccess({
              loadedLists: lists,
            });
          }),
          catchError(() => {
            return of(ContentListActions.sanitizedListsLoadedFailure());
          })
        );
      })
    )
  );

  clearSanitizedView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContextActions.clearSanitizedView),
      withLatestFrom(this.store.select(ContentListSelectors.getCategories)),
      switchMap(([_, categories]) => {
        return this.contentListManagementService.loadLists(categories, undefined, false).pipe(
          map((lists) => {
            return ContextActions.clearSanitizedViewSuccess({
              loadedLists: lists,
            });
          }),
          catchError(() => {
            return of(ContextActions.clearSanitizedViewFailure());
          })
        );
      })
    )
  );

  existingCategoryEffectsCancelled$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.loadLists),
      map(() => ContentListActions.cancelExistingCategoryEffects())
    )
  );

  listExpanded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.listExpanded),
      withLatestFrom(
        this.store.select(ContentListSelectors.getCategories),
        this.store.select(ContextSelectors.getIsSanitizedContentShown)
      ),
      switchMap(([action, categories, isSanitizedContentShown]) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService.loadLists(categories, action.listId, isSanitizedContentShown).pipe(
            map((lists) => {
              return ContentListActions.listsLoadedSuccess({
                loadedLists: lists,
              });
            }),
            catchError(() => {
              return of(ContentListActions.listsLoadedFailure());
            })
          )
        )
      )
    )
  );

  listAdded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.listAdded),
      switchMap((action) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService.addContentList(action.categories, action.list).pipe(
            map((list) => {
              return ContentListActions.listAddedSuccess({
                list: list,
              });
            }),
            catchError((error) => {
              if (error.status === 409) {
                return of(ContentListActions.listAddedDuplicateNameFailure());
              }
              return of(ContentListActions.listAddedFailure());
            })
          )
        )
      )
    )
  );

  listDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.listDeleted),
      switchMap((action) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService.deleteList(action.listId).pipe(
            map(() => {
              return ContentListActions.listDeletedSuccess({
                listId: action.listId,
              });
            }),
            catchError(() => {
              return of(ContentListActions.listDeletedFailure());
            })
          )
        )
      )
    )
  );

  listMoved$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.listMoved),
      switchMap((action) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService.moveList(action.sourceListId, action.destinationListId).pipe(
            map(() => {
              return ContentListActions.listMovedSuccess({
                listId: action.sourceListId,
              });
            }),
            catchError((serviceError) => {
              const errorResponse = serviceError.error as UpdateResponse;
              if (errorResponse?.error === ErrorMessage.ListWithSameDescriptionAlreadyExists) {
                return of(ContentListActions.listMovedDuplicateNameFailure());
              }
              return of(ContentListActions.listMovedFailure());
            })
          )
        )
      )
    )
  );

  listRenamed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.listRenamed),
      switchMap((action) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService.renameList(action.listId, action.newDescription).pipe(
            map(() => {
              return ContentListActions.listRenamedSuccess({
                listId: action.listId,
                newDescription: action.newDescription,
              });
            }),
            catchError((serviceError) => {
              const errorResponse = serviceError.error as UpdateResponse;
              if (errorResponse?.error === ErrorMessage.ListWithSameDescriptionAlreadyExists) {
                return of(ContentListActions.listRenamedDuplicateNameFailure());
              }
              return of(ContentListActions.listRenamedFailure());
            })
          )
        )
      )
    )
  );
}

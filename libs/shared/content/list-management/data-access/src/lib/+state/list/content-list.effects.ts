import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ContentListActions from './content-list.actions';
import * as ContentListSelectors from './content-list.selectors';
import * as ContentListManagementActions from '../content-list-management.actions';
import * as ContentListManagementSelectors from '../content-list-management.selectors';
import { catchError, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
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
        this.store.select(ContentListManagementSelectors.getShowSanitizedContent)
      ),
      switchMap(([_, contentListTreeStatesByCategory, categories, expandedListIds, showSanitizedContent]) => {
        const loadListsCalls: Observable<any>[] = [];
        loadListsCalls.push(this.contentListManagementService.loadLists(categories, undefined, showSanitizedContent));
        //try to get expanded lists from the store if the current state was not reset(loadLists action was not dispatched)
        const expandedLists =
          expandedListIds?.length > 0
            ? expandedListIds
            : contentListTreeStatesByCategory[categories.join()]?.expandedListIds;
        if (expandedLists) {
          expandedLists.forEach((id) =>
            loadListsCalls.push(this.contentListManagementService.loadLists(categories, id, showSanitizedContent))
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
      ofType(ContentListManagementActions.showSanitizedContent),
      withLatestFrom(this.store.select(ContentListSelectors.getCategories)),
      switchMap(([_, categories]) => this.selectFirstSanitizedList(categories, undefined))
    )
  );

  selectFirstSanitizedList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.selectFirstSanitizedList),
      withLatestFrom(this.store.select(ContentListSelectors.getCategories)),
      switchMap(([action, categories]) => this.selectFirstSanitizedList(categories, action.listId))
    )
  );

  private selectFirstSanitizedList(categories: string[], listId: string) {
    return this.contentListManagementService.loadLists(categories, listId, true).pipe(
      mergeMap((lists) => {
        const result: any[] = [
          ContentListActions.listsLoadedSuccess({
            loadedLists: lists,
          }),
        ];

        if (lists[0].hasChildren) {
          result.push(
            ContentListActions.selectFirstSanitizedList({
              listId: lists[0].id,
            })
          );
        } else {
          result.push(ContentListActions.listSelected({ selectedList: lists[0] }));
        }

        return result;
      }),
      catchError(() => {
        return of(ContentListActions.listsLoadedFailure());
      })
    );
  }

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
        this.store.select(ContentListManagementSelectors.getShowSanitizedContent)
      ),
      switchMap(([action, categories, showSanitizedContent]) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService.loadLists(categories, action.listId, showSanitizedContent).pipe(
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

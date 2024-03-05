import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ContentListManagementActions from './content-list-management.actions';
import * as ContentListSelectors from './content-list-management.selectors';
import { catchError, concatMap, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { Observable, forkJoin, of, race, throwError } from 'rxjs';
import { ContentListManagementService } from '../services/content-list-management.service';
import { Store } from '@ngrx/store';
import { ContentList, ErrorMessage, UpdateListResponse } from '@hcworkspace/shared/content/list-management/model';
import { contentListManagementQuery } from './content-list-management.selectors';
import { ListItemResolverProvider } from '../..';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
@Injectable()
export class ContentListManagementEffects {
  constructor(
    private readonly actions$: Actions,
    private store: Store,
    private contentListManagementService: ContentListManagementService,
    private itemResolverProvider: ListItemResolverProvider,
    private toaster: MepToastService
  ) {}

  // TODO: Move to dedicated items effects
  loadListItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listSelected),
      switchMap((action) => {
        return this.contentListManagementService.loadListItems(action.selectedList.id).pipe(
          map((items) => {
            return ContentListManagementActions.listsItemsLoadSuccess({ items });
          }),
          catchError(() => {
            return of(ContentListManagementActions.listsItemsLoadFailure());
          })
        );
      })
    )
  );

  itemCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.itemCreated),
      withLatestFrom(this.store.select(contentListManagementQuery.getSelectedList)),
      switchMap(([action, selectedList]) =>
        this.contentListManagementService.addItemToList(selectedList.id, action.item).pipe(
          map((item) => {
            return ContentListManagementActions.itemCreatedSuccess({ item });
          }),
          catchError(() => {
            return of(ContentListManagementActions.itemCreatedFailure({ item: action.item }));
          })
        )
      )
    )
  );

  itemCreatedSuccessToast$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ContentListManagementActions.itemCreatedSuccess),
        tap(() => {
          // TODO: translations
         this.toaster.success('Item successfully added');
        })
      ),
    { dispatch: false }
  );

  itemCreatedFailureToast$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ContentListManagementActions.itemCreatedFailure),
        tap(() => {
          // TODO: translations
          this.toaster.error('Item was not successfully saved');
        })
      ),
    { dispatch: false }
  );

  addItemToList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.itemResolveSuccess),
      withLatestFrom(this.store.select(contentListManagementQuery.getSelectedList)),
      concatMap(([action, selectedList]) => {
        return this.contentListManagementService.addItemToList(selectedList.id, action.item).pipe(
          map((item) => {
            return ContentListManagementActions.itemAddedToListSuccess({ item });
          }),
          catchError(() => {
            return of(ContentListManagementActions.itemAddedToListFailure());
          })
        );
      })
    )
  );

  resolveListItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.itemSelectedToAdd),
      switchMap((action) => {
        return this.itemResolverProvider.getCurrentResolver().resolveSearchItem(action.itemProvider, action.itemId);
      }),
      map((item) => {
        return !item
          ? ContentListManagementActions.itemResolveFailure()
          : ContentListManagementActions.itemResolveSuccess({ item });
      }),
      catchError((e) => {
        return of(ContentListManagementActions.itemResolveFailure());
      })
    )
  );

  itemDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.itemDeleted),
      switchMap((action) =>
        this.contentListManagementService.deleteItem(action.listId, action.itemId).pipe(
          map(() => {
            return ContentListManagementActions.itemDeletedSuccess();
          }),
          catchError(() => {
            return of(ContentListManagementActions.itemDeletedFailure());
          })
        )
      )
    )
  );

  // TODO: Move to dedicated List effects
  loadLists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.loadLists),
      withLatestFrom(
        this.store.select(ContentListSelectors.contentListManagementQuery.getContentListTreeStatesByCategory)
      ),
      switchMap(([action, contentListTreeStatesByCategory]) => {
        const loadListsCalls: Observable<any>[] = [];
        loadListsCalls.push(this.contentListManagementService.loadLists(action.categories));
        const expandedListIds = contentListTreeStatesByCategory[action.categories.join()]?.expandedListIds;
        if (expandedListIds) {
          expandedListIds.forEach((id) =>
            loadListsCalls.push(this.contentListManagementService.loadLists(action.categories, id))
          );
        }
        return forkJoin(loadListsCalls);
      }),
      map((resultsArray) => {
        return ContentListManagementActions.expandedListsLoadedSuccess({
          loadedLists: [].concat(...resultsArray),
        });
      }),
      catchError(() => {
        return of(ContentListManagementActions.listsLoadedFailure());
      })
    )
  );

  existingCategoryEffectsCancelled$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.loadLists),
      map(() => ContentListManagementActions.cancelExistingCategoryEffects())
    )
  );

  listExpanded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listExpanded),
      withLatestFrom(this.store.select(ContentListSelectors.contentListManagementQuery.getCategories)),
      switchMap(([action, categories]) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService.loadLists(categories, action.listId).pipe(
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
    )
  );

  listAdded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listAdded),
      switchMap((action) =>
        race(
          this.existingCategoryEffectsCancelled$,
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
    )
  );

  listDeleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listDeleted),
      switchMap((action) =>
        race(
          this.existingCategoryEffectsCancelled$,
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
    )
  );

  listMoved$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listMoved),
      switchMap((action) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService.moveList(action.sourceListId, action.destinationListId).pipe(
            map(() => {
              return ContentListManagementActions.listMovedSuccess();
            }),
            catchError((serviceError) => {
              const errorResponse = serviceError.error as UpdateListResponse;
              if (errorResponse?.error === ErrorMessage.ListWithSameDescriptionAlreadyExists) {
                return of(ContentListManagementActions.listMovedDuplicateNameFailure());
              }
              return of(ContentListManagementActions.listMovedFailure());
            })
          )
        )
      )
    )
  );

  listRenamed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listRenamed),
      switchMap((action) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService.renameList(action.listId, action.newDescription).pipe(
            map(() => {
              return ContentListManagementActions.listRenamedSuccess({
                listId: action.listId,
                newDescription: action.newDescription,
              });
            }),
            catchError(() => {
              return of(ContentListManagementActions.listRenamedFailure());
            })
          )
        )
      )
    )
  );

  listsReloaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.listDeletedSuccess, ContentListManagementActions.listMovedSuccess),
      withLatestFrom(this.store.select(ContentListSelectors.contentListManagementQuery.getCategories)),
      switchMap(([_, categories]) =>
        race(
          this.existingCategoryEffectsCancelled$,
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
    )
  );
}

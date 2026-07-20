import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ContentListActions from './content-list.actions';
import * as ContentListSelectors from './content-list.selectors';
import * as ContextSelectors from '../context/context.selectors';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { Observable, forkJoin, of, race } from 'rxjs';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { Store } from '@ngrx/store';
import { ErrorMessage } from '@hcworkspace/shared/content/list-management/model';
import { ListDeletionHandlerProvider } from '../../services/list-deletion-handler-provider.service';

@Injectable()
export class ContentListEffects {
  constructor(
    private readonly actions$: Actions,
    private store: Store,
    private contentListManagementService: ContentListManagementService,
    private listDeletionHandlerProvider: ListDeletionHandlerProvider
  ) {}

  loadLists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.loadLists, ContentListActions.listDeletedSuccess, ContentListActions.listMovedSuccess),
      withLatestFrom(
        this.store.select(ContentListSelectors.getContentListTreeStatesByCategory),
        this.store.select(ContentListSelectors.getCategories),
        this.store.select(ContentListSelectors.getExpandedListIds),
        this.store.select(ContextSelectors.getIsOrderedContentShown),
        this.store.select(ContentListSelectors.getEntityId)
      ),
      switchMap(
        ([action, contentListTreeStatesByCategory, categories, expandedListIds, isOrderedContentShown, entityId]) => {
          const orderBy = isOrderedContentShown ? 'orderKey' : null;
          const loadListsCalls: Observable<any>[] = [];
          loadListsCalls.push(this.contentListManagementService.loadLists(categories, entityId, null, orderBy));
          //try to get expanded lists from the store if the current state was not reset(loadLists action was not dispatched)
          const expandedLists =
            expandedListIds?.length > 0
              ? expandedListIds
              : contentListTreeStatesByCategory[categories.join()]?.expandedListIds;
          if (expandedLists) {
            expandedLists.forEach((id) =>
              loadListsCalls.push(this.contentListManagementService.loadLists(categories, entityId, id, orderBy))
            );
          }
          return forkJoin(loadListsCalls);
        }
      ),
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
        this.store.select(ContextSelectors.getIsOrderedContentShown),
        this.store.select(ContentListSelectors.getEntityId)
      ),
      switchMap(([action, categories, isOrderedContentShown, entityId]) =>
        race(
          this.existingCategoryEffectsCancelled$,
          this.contentListManagementService
            .loadLists(categories, entityId, action.listId, isOrderedContentShown ? 'orderKey' : null)
            .pipe(
              map((lists) => {
                return ContentListActions.listExpandedSuccess({
                  loadedLists: lists,
                });
              }),
              catchError(() => {
                return of(ContentListActions.listExpandedFailure());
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
          this.listDeletionHandlerProvider.getCurrentHandler()
            ? this.contentListManagementService.getDescendantsListIds(action.listId).pipe(
                switchMap((descendantListIds) =>
                  this.listDeletionHandlerProvider
                    .getCurrentHandler()
                    .canDelete([action.listId, ...descendantListIds])
                    .pipe(
                      switchMap((canDelete) => {
                        if (canDelete) {
                          return this.deleteList(action.listId);
                        } else {
                          return of(ContentListActions.listDeletedRejected());
                        }
                      })
                    )
                )
              )
            : this.deleteList(action.listId)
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
          this.contentListManagementService
            .moveList(action.sourceListId, action.lowerBoundId, action.upperBoundId, action.destinationListId)
            .pipe(
              map(() => {
                return ContentListActions.listMovedSuccess({
                  listId: action.sourceListId,
                });
              }),
              catchError((serviceError) => {
                if (serviceError.error === ErrorMessage.ListWithSameDescriptionAlreadyExists) {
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
              if (serviceError.error === ErrorMessage.ListWithSameDescriptionAlreadyExists) {
                return of(ContentListActions.listRenamedDuplicateNameFailure());
              }
              return of(ContentListActions.listRenamedFailure());
            })
          )
        )
      )
    )
  );

  checkListExists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.checkListExists),
      switchMap((action) =>
        this.contentListManagementService
          .checkListExists(action.description, action.categories, action.parentId, action.entityId)
          .pipe(
            map((exists) => {
              return ContentListActions.checkListExistsComplete({
                exists,
                description: action.description,
                categories: action.categories,
                parentId: action.parentId,
                entityId: action.entityId,
                requestId: action.requestId,
              });
            }),
            catchError(() =>
              of(
                ContentListActions.checkListExistsFailure({
                  description: action.description,
                  categories: action.categories,
                  parentId: action.parentId,
                })
              )
            )
          )
      )
    )
  );

  private deleteList(listId: string): Observable<any> {
    return this.contentListManagementService.deleteList(listId).pipe(
      map(() => ContentListActions.listDeletedSuccess({ listId })),
      catchError(() => of(ContentListActions.listDeletedFailure()))
    );
  }
}

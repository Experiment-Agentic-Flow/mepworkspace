import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import { ContentListManagementEvents } from '@hcworkspace/shared/content/list-management/api';
import * as ContentListActions from '../list/content-list.actions';

@Injectable()
export class PublishContentListManagementEventsEffects {
  constructor(private actions$: Actions) {}

  checkListExistsComplete$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.checkListExistsComplete),
      map((action) => {
        return ContentListManagementEvents.checkListExistsComplete({
          exists: action.exists,
          description: action.description,
          categories: action.categories,
          parentId: action.parentId,
          entityId: action.entityId,
          requestId: action.requestId,
        });
      })
    )
  );

  expandedListsLoadedSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.expandedListsLoadedSuccess),
      map((action) => {
        return ContentListManagementEvents.expandedListsLoadedSuccess({
          loadedLists: action.loadedLists,
        });
      })
    )
  );

  listsLoadedFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.listsLoadedFailure),
      map((action) => {
        return ContentListManagementEvents.listsLoadedFailure();
      })
    )
  );

  listDeletedSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.listDeletedSuccess),
      map((action) => {
        return ContentListManagementEvents.listDeletedSuccess({ listId: action.listId });
      })
    )
  );
}

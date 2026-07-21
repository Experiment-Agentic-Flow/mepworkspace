import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { ContentListManagementCommands } from '@hcworkspace/shared/content/list-management/api';
import * as ContentListActions from '../list/content-list.actions';

@Injectable()
export class ConsumeContentListManagementCommandsEffects {
  constructor(private actions$: Actions) {}

  checkListExists$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ContentListManagementCommands.checkListExists),
      map((action) => {
        return ContentListActions.checkListExists({
          description: action.description,
          categories: action.categories,
          parentId: action.parentId,
          entityId: action.entityId,
          requestId: action.requestId,
        });
      })
    );
  });

  loadLists$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ContentListManagementCommands.loadLists),
      map((action) => {
        return ContentListActions.loadLists({ categories: action.categories, entityId: action.entityId });
      })
    );
  });

  listAdded$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ContentListManagementCommands.listAdded),
      map((action) => {
        return ContentListActions.listAddedSuccess({ list: action.list });
      })
    );
  });
}

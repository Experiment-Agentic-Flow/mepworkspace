import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import {ContentListManagementCommands} from '@hcworkspace/shared/content/list-management/api';
import * as ContentListActions from '../list/content-list.actions';

@Injectable()
export class ConsumeContentListManagementCommandsEffects {
  constructor(
    private actions$: Actions,
  ) {}

  checkListExists$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ContentListManagementCommands.checkListExists),
      map((action) => {
        return ContentListActions.checkListExists({description: action.description, 
          categories: action.categories, parentId: action.parentId, entityId: action.entityId});
      })
    );
  });

  addList$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ContentListManagementCommands.addList),
      map((action) => {
        return ContentListActions.listAdded({categories: action.categories, list: action.list});
      })
    );
  });
}

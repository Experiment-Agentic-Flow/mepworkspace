import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import {ContentListManagementCommands} from '@hcworkspace/shared/content/list-management/api';
import * as ContentListActions from '../list/content-list.actions';

@Injectable({ providedIn: 'root' })
export class ConsumeContentListManagementCommandsEffects {
  constructor(
    private actions$: Actions,
  ) {}

  addList$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ContentListManagementCommands.addList),
      map((action) => {
        return ContentListActions.listAdded({categories: action.categories, list: action.list});
      })
    );
  });
}

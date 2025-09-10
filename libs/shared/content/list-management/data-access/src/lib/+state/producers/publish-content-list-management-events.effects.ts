import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import {ContentListManagementEvents} from '@hcworkspace/shared/content/list-management/api';
import * as ContentListActions from '../list/content-list.actions';

@Injectable({ providedIn: 'root' })
export class PublishContentListManagementEventsEffects {
  constructor(private actions$: Actions) {}

  listAddedSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListActions.listAddedSuccess),
      map((action) => {
        return ContentListManagementEvents.listAddedSuccess({list: action.list});
      })
    ));
}

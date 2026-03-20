import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as PickListActions from './picklist.actions';
import { PickListService } from '../services/picklist.services';

@Injectable()
export class PickListEffects {
  private readonly actions$ = inject(Actions);
  private readonly picklistService = inject(PickListService);

  getPickList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PickListActions.getPickList),
      mergeMap(({ list }) =>
        this.picklistService.getPickList(list).pipe(
          map((response) =>
            PickListActions.getPickListSuccess({
              picklist: response.picklists ?? [],
              response,
            })
          ),
          catchError((error) => of(PickListActions.getPickListFailure({ error })))
        )
      )
    )
  );

  constructor() {}
}

import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';

import {
  EstimateItemsActionTypes,
  SelectEstimateItems,
  EstimateItemsSelected,
  SelectEstimateItemsError,
} from './estimate-items.actions';
import { map } from 'rxjs/operators';
import { EstimateItemService } from '../../services/estimate-items.service';

@Injectable()
export class EstimateItemsEffects {
  selectEstimateItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateItemsActionTypes.SelectEstimateItems),
      fetch({
        run: (action: SelectEstimateItems) => {
          return this.estimateItemService.getByEstimateId(action.payload).pipe(
            //return this.estimateItemService.getById(action.payload).pipe(/*** Construct Estimate Item Service***/
            map((data) => {
              return new EstimateItemsSelected(data);
            })
          );
        },

        onError: (action: SelectEstimateItems, error) => {
          return new SelectEstimateItemsError(error);
        },
      })
    )
  );

  constructor(
    private actions$: Actions,
    private estimateItemService: EstimateItemService
  ) {}
}

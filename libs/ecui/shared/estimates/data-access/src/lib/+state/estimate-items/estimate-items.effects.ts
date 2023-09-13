import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@ngrx/router-store/data-persistence';

import {
  EstimateItemsActionTypes,
  SelectEstimateItems,
  EstimateItemsSelected,
  SelectEstimateItemsError,
  AddEstimateItem,
  EstimateItemAdded,
  AddEstimateItemError,
  DeleteEstimateItem,
  EstimateItemDeleted,
  DeleteEstimateItemError,
  UpdateEstimateItem,
  EstimateItemUpdated,
  EstimateItemUpdateError,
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

  addEstimateIem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateItemsActionTypes.AddEstimateItem),
      fetch({
        run: (action: AddEstimateItem) => {
          return this.estimateItemService.add(action.payload).pipe(
            map((data) => {
              return new EstimateItemAdded(data);
            })
          );
        },

        onError: (action: AddEstimateItem, error) => {
          return new AddEstimateItemError(error);
        },
      })
    )
  );

  deleteEstimateItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateItemsActionTypes.DeleteEstimateItem),
      fetch({
        run: (action: DeleteEstimateItem) => {
          return this.estimateItemService.delete(action.payload).pipe(
            map((data) => {
              return new EstimateItemDeleted(action.payload);
            })
          );
        },

        onError: (action: DeleteEstimateItem, error) => {
          console.error('Error', error);
          return new DeleteEstimateItemError(error);
        },
      })
    )
  );

  updateCostLibrary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateItemsActionTypes.UpdateEstimateItem),
      pessimisticUpdate({
        run: (action: UpdateEstimateItem) => {
          return this.estimateItemService.update(action.id, action.patch).pipe(map(() => new EstimateItemUpdated()));
        },
        onError: (action: UpdateEstimateItem, error) => {
          console.error('Error', error);
          return new EstimateItemUpdateError(error);
        },
      })
    )
  );

  constructor(private actions$: Actions, private estimateItemService: EstimateItemService) {}
}

import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { EstimateItemsPartialState } from './estimate-items.reducer';
import {
  EstimateItemsActionTypes, SelectEstimateItems, EstimateItemsSelected, SelectEstimateItemsError, AddEstimateItem, EstimateItemAdded, AddEstimateItemError,
  DeleteEstimateItem, EstimateItemDeleted, DeleteEstimateItemError, UpdateEstimateItem, EstimateItemUpdated, EstimateItemUpdateError
} from './estimate-items.actions';
import { EstimateItemService } from '../../estimate-items/services/estimate-items.service';
import { map } from 'rxjs/operators';

@Injectable()
export class EstimateItemsEffects {
  @Effect() selectEstimateItems$ = this.dataPersistence.fetch(EstimateItemsActionTypes.SelectEstimateItems, {
    run: (action: SelectEstimateItems, state: EstimateItemsPartialState) => {
      return this.estimateItemService.getById(action.payload).pipe(
        map(data => {
          return new EstimateItemsSelected(data);
        })
      );
    },

    onError: (action: SelectEstimateItems, error) => {
      return new SelectEstimateItemsError(error);
    }
  });

  @Effect() addEstimateIem$ = this.dataPersistence.fetch(EstimateItemsActionTypes.AddEstimateItem, {
    run: (action: AddEstimateItem, state: EstimateItemsPartialState) => {
      return this.estimateItemService.add(action.payload).pipe(
        map(data => {
          return new EstimateItemAdded(data);
        })
      );
    },

    onError: (action: AddEstimateItem, error) => {
      return new AddEstimateItemError(error);
    }
  });

  @Effect() deleteEstimateItem$ = this.dataPersistence.fetch(EstimateItemsActionTypes.DeleteEstimateItem, {
    run: (action: DeleteEstimateItem, state: EstimateItemsPartialState) => {
      return this.estimateItemService.delete(action.payload).pipe(
        map(data => {
          return new EstimateItemDeleted(action.payload);
        })
      );
    },

    onError: (action: DeleteEstimateItem, error) => {
      console.error('Error', error);
      return new DeleteEstimateItemError(error);
    }
  });

  @Effect()
  updateCostLibrary$ = this.dataPersistence.pessimisticUpdate(EstimateItemsActionTypes.UpdateEstimateItem, {
    run: (action: UpdateEstimateItem) => {
      return this.estimateItemService.update(action.id, action.patch).pipe(
        map(() => new EstimateItemUpdated())
      );
    },
    onError: (action: UpdateEstimateItem, error) => {
      console.error('Error', error);
      return new EstimateItemUpdateError(error);
    }
  });

  constructor(private actions$: Actions, 
    private dataPersistence: DataPersistence<EstimateItemsPartialState>,
    private estimateItemService: EstimateItemService) {}
}

import { Injectable } from '@angular/core';
import { createEffect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { EstimateItemsPartialState } from './estimate-items.reducer';
import {
  EstimateItemsActionTypes, SelectEstimateItems, EstimateItemsSelected, SelectEstimateItemsError, AddEstimateItem, EstimateItemAdded, AddEstimateItemError,
  DeleteEstimateItem, EstimateItemDeleted, DeleteEstimateItemError, UpdateEstimateItem, EstimateItemUpdated, EstimateItemUpdateError
} from './estimate-items.actions';
import { map } from 'rxjs/operators';
import { EstimateItemService } from '../../services/estimate-items.service';

@Injectable()
export class EstimateItemsEffects {
  selectEstimateItems$ = createEffect(() => this.dataPersistence.fetch(EstimateItemsActionTypes.SelectEstimateItems, {
    run: (action: SelectEstimateItems, state: EstimateItemsPartialState) => {
      return this.estimateItemService.getByEstimateId(action.payload).pipe(
        //return this.estimateItemService.getById(action.payload).pipe(/*** Construct Estimate Item Service***/  
        map(data => {
          return new EstimateItemsSelected(data);
        })
      );
    },

    onError: (action: SelectEstimateItems, error) => {
      return new SelectEstimateItemsError(error);
    }
  }));

  addEstimateIem$ = createEffect(() => this.dataPersistence.fetch(EstimateItemsActionTypes.AddEstimateItem, {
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
  }));

  deleteEstimateItem$ = createEffect(() => this.dataPersistence.fetch(EstimateItemsActionTypes.DeleteEstimateItem, {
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
  }));

  updateCostLibrary$ = createEffect(() => this.dataPersistence.pessimisticUpdate(EstimateItemsActionTypes.UpdateEstimateItem, {
    run: (action: UpdateEstimateItem) => {
      return this.estimateItemService.update(action.id, action.patch).pipe(
        map(() => new EstimateItemUpdated())
      );
    },
    onError: (action: UpdateEstimateItem, error) => {
      console.error('Error', error);
      return new EstimateItemUpdateError(error);
    }
  }));

  constructor(private actions$: Actions,
    private dataPersistence: DataPersistence<EstimateItemsPartialState>,
    private estimateItemService: EstimateItemService) {}
}

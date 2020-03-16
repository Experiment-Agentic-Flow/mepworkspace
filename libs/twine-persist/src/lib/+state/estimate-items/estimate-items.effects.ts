import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { EstimateItemsPartialState } from './estimate-items.reducer';
import {
  EstimateItemsActionTypes, SelectEstimateItems, EstimateItemsSelected, SelectEstimateItemsError, AddEstimateItem, EstimateItemAdded, AddEstimateItemError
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

  constructor(private actions$: Actions, 
    private dataPersistence: DataPersistence<EstimateItemsPartialState>,
    private estimateItemService: EstimateItemService) {}
}

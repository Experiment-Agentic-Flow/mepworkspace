import { Injectable } from '@angular/core';
import { createEffect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { EstimatesPartialState } from './estimates.reducer';
import { LoadEstimates, EstimatesLoaded, EstimatesLoadError, EstimatesActionTypes, SelectEstimate, SelectEstimateError, EstimateSelected, CreateEstimate, CreateEstimateError, UpdateEstimate, UpdateEstimateError, EstimateCreated, EstimateUpdated, DeleteEstimate, EstimateDeleted, DeleteEstimateError } from './estimates.actions';
import { EstimateService } from '../services/estimate.service';
import { map } from 'rxjs/operators';

@Injectable()
export class EstimatesEffects {
  loadEstimates$ = createEffect(() => this.dataPersistence.fetch(EstimatesActionTypes.LoadEstimates, {
    run: (action: LoadEstimates, state: EstimatesPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.estimateService.get().pipe(
        map(data => {
          return new EstimatesLoaded(data);
        })
      );
    },

    onError: (action: LoadEstimates, error) => {
      console.error('Error', error);
      return new EstimatesLoadError(error);
    }
  }));

  selectEstimate$ = createEffect(() => this.dataPersistence.fetch(EstimatesActionTypes.SelectEstimate, {
    run: (action: SelectEstimate, state: EstimatesPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.estimateService.getById(action.payload).pipe(
        map(data => {
          return new EstimateSelected(data);
        })
      );
    },

    onError: (action: SelectEstimate, error) => {
      console.error('Error', error);
      return new SelectEstimateError(error);
    }
  }));

  createEstimate$ = createEffect(() => this.dataPersistence.fetch(EstimatesActionTypes.CreateEstimate, {
    run: (action: CreateEstimate, state: EstimatesPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.estimateService.add(action.payload).pipe(
        map(data => {
          return new EstimateCreated(data);
        })
      );
    },

    onError: (action: CreateEstimate, error) => {
      console.error('Error', error);
      return new CreateEstimateError(error);
    }
  }));

  updateEstimate$ = createEffect(() => this.dataPersistence.fetch(EstimatesActionTypes.UpdateEstimate, {
    run: (action: UpdateEstimate, state: EstimatesPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.estimateService.update(action.payload).pipe(
        map(data => {
          return new EstimateUpdated(data);
        })
      );
    },

    onError: (action: UpdateEstimate, error) => {
      console.error('Error', error);
      return new UpdateEstimateError(error);
    }
  }));

  deleteEstimate$ = createEffect(() => this.dataPersistence.fetch(EstimatesActionTypes.DeleteEstimate, {
    run: (action: DeleteEstimate, state: EstimatesPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.estimateService.delete(action.payload).pipe(
        map(data => {
          return new EstimateDeleted(action.payload);
        })
      );
    },

    onError: (action: DeleteEstimate, error) => {
      console.error('Error', error);
      return new DeleteEstimateError(error);
    }
  }));

  constructor(private actions$: Actions,
    private dataPersistence: DataPersistence<EstimatesPartialState>,
    private estimateService: EstimateService) { }
}

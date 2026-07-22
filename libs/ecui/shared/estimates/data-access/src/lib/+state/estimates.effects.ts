import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';

import {
  LoadEstimates,
  EstimatesLoaded,
  EstimatesLoadError,
  EstimatesActionTypes,
  SelectEstimate,
  SelectEstimateError,
  EstimateSelected,
  CreateEstimate,
  CreateEstimateError,
  UpdateEstimate,
  UpdateEstimateError,
  EstimateCreated,
  EstimateUpdated,
  DeleteEstimate,
  EstimateDeleted,
  DeleteEstimateError,
} from './estimates.actions';
import { EstimateService } from '../services/estimate.service';
import { map } from 'rxjs/operators';

@Injectable()
export class EstimatesEffects {
  loadEstimates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActionTypes.LoadEstimates),
      fetch({
        run: (action: LoadEstimates) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          return this.estimateService.get().pipe(
            map((data) => {
              return new EstimatesLoaded(data);
            })
          );
        },

        onError: (action: LoadEstimates, error) => {
          console.error('Error', error);
          return new EstimatesLoadError(error);
        },
      })
    )
  );

  selectEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActionTypes.SelectEstimate),
      fetch({
        run: (action: SelectEstimate) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          return this.estimateService.getById(action.payload).pipe(
            map((data) => {
              return new EstimateSelected(data);
            })
          );
        },

        onError: (action: SelectEstimate, error) => {
          console.error('Error', error);
          return new SelectEstimateError(error);
        },
      })
    )
  );

  createEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActionTypes.CreateEstimate),
      fetch({
        run: (action: CreateEstimate) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          return this.estimateService.add(action.payload).pipe(
            map((data) => {
              return new EstimateCreated(data);
            })
          );
        },

        onError: (action: CreateEstimate, error) => {
          console.error('Error', error);
          return new CreateEstimateError(error);
        },
      })
    )
  );

  updateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActionTypes.UpdateEstimate),
      fetch({
        run: (action: UpdateEstimate) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          return this.estimateService.update(action.payload).pipe(
            map((data) => {
              return new EstimateUpdated(data);
            })
          );
        },

        onError: (action: UpdateEstimate, error) => {
          console.error('Error', error);
          return new UpdateEstimateError(error);
        },
      })
    )
  );

  deleteEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActionTypes.DeleteEstimate),
      fetch({
        run: (action: DeleteEstimate) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          return this.estimateService.delete(action.payload).pipe(
            map((data) => {
              return new EstimateDeleted(action.payload);
            })
          );
        },

        onError: (action: DeleteEstimate, error) => {
          console.error('Error', error);
          return new DeleteEstimateError(error);
        },
      })
    )
  );

  constructor(
    private actions$: Actions,
    private estimateService: EstimateService
  ) {}
}

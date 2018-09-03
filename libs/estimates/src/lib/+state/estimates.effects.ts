import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map } from 'rxjs/operators'
import { EstimatesState, Estimate } from './estimates.reducer';
import {
  LoadEstimates,
  EstimatesLoaded,
  EstimatesLoadError,
  EstimatesActionTypes,
  CreateEstimate,
  EstimateCreated,
  EstimateCreateError
} from './estimates.actions';
import { RestEstimateService } from '../services/rest-estimate.service';

@Injectable()
export class EstimatesEffects {
  @Effect()
  loadEstimates$ = this.dataPersistence.fetch(
    EstimatesActionTypes.LoadEstimates,
    {
      run: (action: LoadEstimates, state: EstimatesState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restestimateService.getEstimates().pipe(map (data => {
          return new EstimatesLoaded(data);
        }));
      },

      onError: (action: LoadEstimates, error) => {
        console.error('Error', error);
        return new EstimatesLoadError(error);
      }
    }
  );

  @Effect()
  createEstimate$ = this.dataPersistence.fetch(
    EstimatesActionTypes.CreateEstimate,
    {
      run: (action: CreateEstimate, state: EstimatesState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restestimateService.createEstimate(action.payload).pipe(map (data => {
          return new EstimateCreated(data);
        }));
      },

      onError: (action: CreateEstimate, error) => {
        console.error('Error', error);
        return new EstimateCreateError(error);
      }
    }
  );
         

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<EstimatesState>,
    private http: HttpClient,
    private restestimateService: RestEstimateService
  ) {}
}

import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map, switchMap, mergeMap } from 'rxjs/operators'
import { EstimatesState } from './estimates.reducer';

import { RestEstimateService } from '../../estimates/estimatesservices/rest-estimate.service';
 
import {
  LoadEstimates,
  EstimatesLoaded,
  EstimatesLoadError,
  EstimatesActionTypes,
  CreateEstimate,
  EstimateCreated,
  EstimateDelete,
  EstimateDeleted,
  EstimateCreateError,
  EstimateDeleteError,
  EstimateSelected,
  SaveEstimates,
  SaveEstimatesError,
  EstimatesSaved,
  EditEstimate,
  EditEstimateError,
  EstimateEdited} from './estimates.actions';
 


@Injectable()
export class EstimatesEffects {
  @Effect()
  loadEstimates$ = this.dataPersistence.fetch(
    EstimatesActionTypes.LoadEstimates,
    {
      run: (a: LoadEstimates, state: EstimatesState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restestimateService.getEstimates().pipe(map (data => {
          return new EstimatesLoaded(data);
        }));
      },

      onError: (action: LoadEstimates, error) => {
        console.error('Estimates Loaded Error', error);
        return new EstimatesLoadError(error);
      }
    }
  );

  @Effect()
  createEstimate$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.CreateEstimate,
    {
      run: (action: CreateEstimate) => {
        
        return this.restestimateService.createEstimate(action.payload).pipe( 
          mergeMap(data =>
              [
                new EstimateCreated(data), 
                new EstimateSelected(data.id)
              ]
          ));
      },
      onError: (action: CreateEstimate, error) => {
        console.error('Error', error);
        return new EstimateCreateError(error);
      }
    }
  );
  
  @Effect()
  editEstimate$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.EditEstimate, {
    run: (action: EditEstimate) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      // devnote: https://medium.com/@amcdnl/dispatching-multiple-actions-from-ngrx-effects-c1447ceb6b22
      // devote: createEstimate handles save and update
      return this.restestimateService.createEstimate(action.payload).pipe( 
      switchMap(res => 
        [
          new EstimateEdited(),
          new EstimateSelected(res.id),
          //new LoadEstimates()
      ]));
    },
    onError: (action: EditEstimate, error) => {
      console.error('Error', error);
      return new EditEstimateError(error);
    }
  });

  @Effect()
  deleteEstimate$ = this.dataPersistence.fetch(
    EstimatesActionTypes.EstimateDelete,
    {
      run: (action: EstimateDelete) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return this.restestimateService.deleteEstimate(action.id).pipe(
          map( () => {
            return new EstimateDeleted();
          })
        );
      },
      onError: (action: EstimateDelete, error) => {
        console.error('Error', error);
        return new EstimateDeleteError(error);
      }
    }
  );

  @Effect()
  saveEstimates$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.SaveEstimates, {
    run: (action: SaveEstimates) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list..
      return this.restestimateService.saveEstimates(action.payload).pipe( 
      map(() => {
          return new EstimatesSaved();
        }
      ));
    },
    onError: (action: SaveEstimates, error) => {
      console.error('Error', error);
      return new SaveEstimatesError(error);
    }
  });
  
  constructor(
    private dataPersistence: DataPersistence<EstimatesState>,
    private restestimateService: RestEstimateService  ) {}
}

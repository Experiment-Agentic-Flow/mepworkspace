import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map, switchMap, mergeMap, mapTo, tap } from 'rxjs/operators'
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
  // SaveEstimates,
  // SaveEstimatesError,
  // EstimatesSaved,
  EditEstimate,
  EditEstimateError,
  EstimateEdited,
  EstimateFirstDrawingLoaded} from './estimates.actions';
import { from, of, merge } from 'rxjs';
import { InitCloseoutData } from '../../closeout/closeout.actions';
 
@Injectable()
export class EstimatesEffects {
  constructor(
    private dataPersistence: DataPersistence<EstimatesState>,
    private restestimateService: RestEstimateService  ) {}

  @Effect()
  loadEstimates$ = this.dataPersistence.fetch(
    EstimatesActionTypes.LoadEstimates,
    {
      run: (a: LoadEstimates, state: EstimatesState) => {
        // Load estimates and first drawing for each estimate.
        // Will emit EstimatesLoaded, EstimateFirstDrawingLoaded, EstimateFirstDrawingLoaded...
        return this.restestimateService.getEstimates().pipe(
          switchMap(estimates => merge(
            of(new EstimatesLoaded(estimates)),
            from(estimates).pipe(
              mergeMap(estimate => this.restestimateService.getFirstDrawingForEstimate(estimate.id), undefined, 2),
              map(drawing => new EstimateFirstDrawingLoaded(drawing))
            ))
          )
        );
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
              new EstimateSelected(data.id),
              new InitCloseoutData(data.id)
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
      // devote: createEstimate handles save and update
      return this.restestimateService.createEstimate(action.payload).pipe( 
        mapTo(new EstimateEdited())
      );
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
          mapTo(new EstimateDeleted(action.id))
      )},
      onError: (action: EstimateDelete, error) => {
        console.error('Error', error);
        return new EstimateDeleteError(error);
      }
    }
  );

  // @Effect()
  // saveEstimates$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.SaveEstimates, {
  //   run: (action: SaveEstimates) => {
  //     // Your custom REST 'load' logic goes here. For now just return an empty list..
  //     return this.restestimateService.saveEstimates(action.payload).pipe( 
  //     map(() => {
  //         return new EstimatesSaved();
  //       }
  //     ));
  //   },
  //   onError: (action: SaveEstimates, error) => {
  //     console.error('Error', error);
  //     return new SaveEstimatesError(error);
  //   }
  // });
}

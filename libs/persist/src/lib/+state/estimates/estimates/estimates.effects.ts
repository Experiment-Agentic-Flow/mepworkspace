import { Injectable } from '@angular/core';
import { Effect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { combineLatest } from 'rxjs'
import { map, switchMap, mergeMap, mapTo } from 'rxjs/operators'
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
  EditEstimate,
  EditEstimateError,
  EstimateEdited,
  EstimateFirstDrawingLoaded,
  DuplicateEstimate,
  DuplicateEstimateError,
  EstimateDuplicated,
  LoadEstimate,
  LoadEstimateSuccess,
  LoadEstimateError
} from './estimates.actions';
import { from, of, merge } from 'rxjs';

@Injectable()
export class EstimatesEffects {
  constructor(
    private dataPersistence: DataPersistence<EstimatesState>,
    private restestimateService: RestEstimateService) { }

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
  loadEstimate$ = this.dataPersistence.fetch(
    EstimatesActionTypes.LoadEstimate,
    {
      run: (action: LoadEstimate, state: EstimatesState) => {
        return combineLatest([this.restestimateService.getEstimate(action.payload), this.restestimateService.getFirstDrawingForEstimate(action.payload)]).pipe(
          map(([estimate, drawingThumb]) => {
            estimate.firstDrawingThumbUri = drawingThumb.thumbnailPath;
            return new LoadEstimateSuccess(estimate);
          })
        )
      },
      onError: (action: LoadEstimate, error) => {
        console.error('Estimates Load Error', error);
        return new LoadEstimateError(error);
      }
    }
  );

  @Effect()
  createEstimate$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.CreateEstimate,
    {
      run: (action: CreateEstimate) => {
        //devnote: keep this console log as we're using it to determine why
        //multiple estimates can sometimes get created on a single create estimate
        console.log("Effect Estimate Created temp log: " + action.payload.name);
        return this.restestimateService.createEstimate(action.payload).pipe(
          map(data => {
            if (data) {
              return new EstimateCreated(data)
            }
            else {
              console.log("create estimates returned null for " + action.payload.name);
            }
          })
        );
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
      console.log(action.payload);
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
        )
      },
      onError: (action: EstimateDelete, error) => {
        console.error('Error', error);
        return new EstimateDeleteError(error);
      }
    }
  );

  @Effect()
  duplicateEstimate$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.DuplicateEstimate, {
    run: (action: DuplicateEstimate, state: any) => {

      return this.restestimateService.duplicateEstimate(action.payload).pipe(
        mergeMap(data =>
          [
            new EstimateDuplicated(action.payload, data),
            new LoadEstimates(),
            new EstimateSelected(data.id)
          ]
        )
      )
    },
    onError: (action: DuplicateEstimate, error) => {
      console.error('Error', error);
      return new DuplicateEstimateError(error);
    }
  });
}
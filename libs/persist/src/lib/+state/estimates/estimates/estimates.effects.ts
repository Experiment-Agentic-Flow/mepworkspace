import { EstimatesFacade } from './estimates.facade';
import { Injectable } from '@angular/core';
import { Effect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { combineLatest } from 'rxjs'
import { map, switchMap, mergeMap, mapTo, take } from 'rxjs/operators'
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
  LoadEstimateError,
  EstimateLaborUpdated
} from './estimates.actions';
import { from, of, merge } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { Currency, Estimate } from './models/estimate';
import { LicenseFacade } from '../../license/license.facade';

@Injectable()
export class EstimatesEffects {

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
        this.apiErrorRaise(error, 'LoadEstimates');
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
            estimate.firstDrawingRotation = drawingThumb.rotation;
            return new LoadEstimateSuccess(estimate);
          })
        )
      },
      onError: (action: LoadEstimate, error) => {
        console.error('Estimates Load Error', error);
        this.apiErrorRaise(error, 'LoadEstimate');
        return new LoadEstimateError(error);
      }
    }
  );

  @Effect()
  createEstimate$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.CreateEstimate,
    {
      run: (action: CreateEstimate) => {
        return this.restestimateService.createEstimate(action.payload).pipe(
          map((data: Estimate) => data),
          switchMap(data => this.licenseFacade.isUkLicenseFlag$.pipe(
            take(1),
            map(isUkLicense => {
              if(isUkLicense){
                 this.currency = Currency.GBP;
              }
              if (data) {
                data.currency = this.currency;
                return new EstimateCreated(data)
              }
            else {
              console.log("create estimates returned null for " + action.payload.name);
            }
          })
        )));
      },
      onError: (action: CreateEstimate, error) => {
        console.error('Error', error);
        this.apiErrorRaise(error, 'CreateEstimate');
        return new EstimateCreateError(error);
      }
    }
  );


  @Effect()
  editEstimate$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.EditEstimate, {
    run: (action: EditEstimate) => {
      // devnote: createEstimate handles save and update
      return this.restestimateService.createEstimate(action.payload).pipe(
        mergeMap(data =>
          [
            new EstimateEdited(data),
            new EstimateLaborUpdated()
          ]
        )
      )
    },
    onError: (action: EditEstimate, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'EditEstimate');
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
        this.apiErrorRaise(error, 'EstimateDelete');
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
      this.apiErrorRaise(error, 'DuplicateEstimate');
      return new DuplicateEstimateError(error);
    }
  });


  constructor(
    private dataPersistence: DataPersistence<EstimatesState>,
    private restestimateService: RestEstimateService,
    private estimatseFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade
    ) { }

  errorMessage = { customText: '', error: '' }
  currency : Currency = Currency.USD;

  private apiErrorRaise(error: any, action: string) {
    if (error instanceof HttpErrorResponse) {
      //Backend returns unsuccessful response codes such as 404, 500 etc.
      console.error('Backend returned status code: ', error.status);
      console.error('Response body:', error.message);
      this.errorMessage.customText = "Backend returned error message in action: " + action + ".";
      this.errorMessage.error = JSON.stringify(error.message);
    }
    else {
      //A client-side or network error occurred.
      console.error('A client-side or network error occurred: ', error.message);
      this.errorMessage.customText = "A client-side or network error occurred in action: " + action + ".";
      this.errorMessage.error = JSON.stringify(error.message);
    }
    this.estimatseFacade.raiseApiError(this.errorMessage);
  }
}

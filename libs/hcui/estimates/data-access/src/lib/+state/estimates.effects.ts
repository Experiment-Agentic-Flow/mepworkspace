import { EstimatesFacade } from './estimates.facade';
import { Injectable } from '@angular/core';
import { Effect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { combineLatest } from 'rxjs'
import { map, mergeMap, mapTo, tap } from 'rxjs/operators'
import { EstimatesState } from './estimates.reducer';
import { RestEstimateService } from '../services/rest-estimate.service';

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
  EditEstimate,
  EditEstimateError,
  EstimateEdited,
  DuplicateEstimate,
  DuplicateEstimateError,
  EstimateDuplicated,
  LoadEstimate,
  LoadEstimateSuccess,
  LoadEstimateError,
  EstimateLaborUpdated,
  FetchThumbNails,
  ThumbNailsLoaded,
  LoadUniqueLuckinsTakeoffItems,
  UniqueLuckinsTakeoffItemsLoaded,
  ApiErrorEstimates,
  AddNewLuckinsTakeoffItem,
  NewLuckinsTakeoffItemAdded,
  TransferWonEstimate,
  ReloadEstimate,
  EstimateTransferError,
  EditEstimateStatus,
  LoadEstimateFinalPricing,
  EstimateFinalPricingLoaded
} from './estimates.actions';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '@hcworkspace/utils-common';
// Avoid circular dep from persist StateService
import { StateService } from '../../../../../../persist/src/lib/application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class EstimatesEffects {

  @Effect()
  loadEstimates$ = this.dataPersistence.fetch(
    EstimatesActionTypes.LoadEstimates,
    {
      run:(a: LoadEstimates, state: EstimatesState) => {
        return this.restestimateService.getEstimates().pipe(
          map(data => {
            return new EstimatesLoaded(data);
          })
        )
      },
      onError:(action: LoadEstimates, error) => {
        console.error('Estimates Loaded Error', error);
        this.apiErrorRaise(error, 'LoadEstimates');
        return new EstimatesLoadError(error);
      }
    }
  );

  @Effect()
  loadThumbNails$ = this.dataPersistence.fetch(
    EstimatesActionTypes.FetchThumbNails,
    {
      run:(a:FetchThumbNails, state: EstimatesState) => {
        return this.restestimateService.getThumbNails(a.payload).pipe(
          map(data => {
            return new ThumbNailsLoaded(data);
          })
        )

      },
      onError:(action: FetchThumbNails, error) => {
        console.error('Estimates ThumbNail Error', error);
        this.apiErrorRaise(error, 'FetchThumbNails');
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
        tap(data => {
          if (data) {
            this.toastService.success(this.translocoService.translate('estimates.editEstimateStatus'));
          }
        }),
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
            new EstimateDuplicated(action.payload, data)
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

  @Effect()
  getUniqueLuckinsTakeoffItems$ = this.dataPersistence.fetch(EstimatesActionTypes.LoadUniqueLuckinsTakeoffItems, {
    run: (action: LoadUniqueLuckinsTakeoffItems) => {
      return this.restestimateService.getUniqueTakeoffForUkEstimate(action.estimateId).pipe(
        map(data => {
          return new UniqueLuckinsTakeoffItemsLoaded(data);
        })
      );
    },
    onError: (action: LoadUniqueLuckinsTakeoffItems, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'Load Takeoff List');
      return new ApiErrorEstimates(error);
    }
  });

  @Effect()
  transferWonEstimate$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.TransferWonEstimate, {
    run: (action: TransferWonEstimate) => {
      return this.restestimateService.transferEstimateToContractManagement(action.estimate.id).pipe(
        map(result => {
          if (result === true) {
            this.toastService.success(this.translocoService.translate('estimates.transferWonEstimate'));
            return new EditEstimateStatus(action.estimate);
          } else {
            this.toastService.error(this.translocoService.translate('estimates.estimateTransferError'));
            const estimate = action.estimate;
            estimate.status = action.previousStatus;
            return new ReloadEstimate(estimate);
          }
        })
      );
    },
    onError: (action: TransferWonEstimate, error: any) => {
      console.error('Error', error);
      const estimate = action.estimate;
      estimate.status = action.previousStatus;
      estimate.isFinalPricingLoaded = undefined;
      return new EstimateTransferError(error, estimate);
    }
  });

  @Effect()
  addNewTakeoffItem$ = this.dataPersistence.fetch(EstimatesActionTypes.AddNewLuckinsTakeoffItem, {
    run: (action: AddNewLuckinsTakeoffItem, state: any) => {
      const isExistingItem = state.estimates.uniqueLuckinsTakeoffItems.some(x => x.fittingEntryId === action.takeoffItem.fittingEntryId);
      if(!isExistingItem) {
        return new NewLuckinsTakeoffItemAdded(action.takeoffItem);
      }
    }
  });

  @Effect()
  errorOnTransferWonEstimate$ = this.dataPersistence.fetch(EstimatesActionTypes.EstimateTransferError, {
    run: (action: EstimateTransferError) => {
      this.toastService.error(this.translocoService.translate('estimates.estimateTransferError'));
      return new ReloadEstimate(action.estimate);
    }
  });

  @Effect()
  editEstimateStatus$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.EditEstimateStatus, {
    run: (action: EditEstimateStatus) => {
      // devnote: createEstimate handles save and update
      return this.restestimateService.createEstimate(action.payload).pipe(
        map(data => {
            this.toastService.success(this.translocoService.translate('estimates.editEstimateStatus'));
            return new EstimateEdited(data);
        })
      )
    },
    onError: (action: EditEstimateStatus, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'EditEstimateStatus');
      return new EditEstimateError(error);
    }
  });

  @Effect()
  loadEstimateFinalPricing$ = this.dataPersistence.fetch(EstimatesActionTypes.LoadEstimateFinalPricing, {
    run: (action: LoadEstimateFinalPricing) => {
      return this.persistStateService.getFinalPricing(action.payload).pipe(
        map(data => {
          if(data && data.footerProjectTotal > 0) {
            return new EstimateFinalPricingLoaded(true, action.payload);
          }
          else {
            return new EstimateFinalPricingLoaded(false, action.payload);
          }
        })
      )
    },
    onError: (action: LoadEstimateFinalPricing, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'LoadEstimateFinalPricing failed for estimate id ' + action.payload);
      return new ApiErrorEstimates(error);
    }
  });

  constructor(
    private dataPersistence: DataPersistence<EstimatesState>,
    private restestimateService: RestEstimateService,
    private estimatseFacade: EstimatesFacade,
    private toastService: ToastService,
    private persistStateService: StateService,
    private translocoService: TranslocoService
    ) { }

  errorMessage = { customText: '', error: '' }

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

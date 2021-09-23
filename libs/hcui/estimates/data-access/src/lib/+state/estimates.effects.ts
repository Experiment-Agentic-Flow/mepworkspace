import { Action } from '@ngrx/store';
import { DataPersistence } from '@nrwl/angular';
import { DiscriminatorIndustry, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { Actions, createEffect, Effect, ofType } from '@ngrx/effects';
import { EstimateDataService } from './../services/estimate-data.service';
import { EstimateService } from '../services/estimate.service';
import { EstimatesFacade } from './estimates.facade';
import { EstimatesState } from './estimates.reducer';
import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, of } from 'rxjs';
import { map, mergeMap, mapTo, switchMap, catchError } from 'rxjs/operators';
import {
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
  FetchThumbNails,
  ThumbNailsLoaded,
  EditEstimateStatus,
  ChangeLaborSavingStatus,
  LaborUnitsChanged,
  RevertEditedEstimateLaborUnits,
  EstimatesAction,
  DeleteAllEstimatesForProject,
  DeleteAllEstimatesForProjectSuccess,
  DeleteAllEstimatesForProjectError,
} from './estimates.actions';

@Injectable()
export class EstimatesEffects {
  loadEstimates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActionTypes.LoadEstimates),
      switchMap((payload) => {
        const service = payload.isNewEstimatesFeatureEnabled ? this.estimateDataService : this.estimateService;
        return service.getEstimates().pipe(
          map((estimatesList) => {
            return new EstimatesLoaded(estimatesList);
          }),
          catchError((error) => {
            console.error('Estimates Loaded Error', error);
            this.apiErrorRaise(error, 'LoadEstimates');
            return of(new EstimatesLoadError(error));
          })
        );
      })
    )
  );

  @Effect()
  loadThumbNails$ = this.dataPersistence.fetch(EstimatesActionTypes.FetchThumbNails, {
    run: (a: FetchThumbNails, state: EstimatesState) => {
      return this.estimateService.getThumbNails(a.payload).pipe(
        map((data) => {
          return new ThumbNailsLoaded(data);
        })
      );
    },
    onError: (action: FetchThumbNails, error) => {
      console.error('Estimates ThumbNail Error', error);
      this.apiErrorRaise(error, 'FetchThumbNails');
      return new EstimatesLoadError(error);
    },
  });

  @Effect()
  loadEstimate$ = this.dataPersistence.fetch(EstimatesActionTypes.LoadEstimate, {
    run: (action: LoadEstimate, state: EstimatesState) => {
      return combineLatest([
        this.estimateService.getEstimate(action.payload),
        this.estimateService.getFirstDrawingForEstimate(action.payload),
      ]).pipe(
        map(([estimate, drawingThumb]) => {
          estimate.firstDrawingThumbUri = drawingThumb.thumbnailPath;
          estimate.firstDrawingRotation = drawingThumb.rotation;
          return new LoadEstimateSuccess(estimate);
        })
      );
    },
    onError: (action: LoadEstimate, error) => {
      console.error('Estimates Load Error', error);
      this.apiErrorRaise(error, 'LoadEstimate');
      return new LoadEstimateError(error);
    },
  });

  createEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActionTypes.CreateEstimate),
      switchMap((action: CreateEstimate) => {
        const serviceResult = action.isNewEstimatesFeatureEnabled
          ? this.estimateDataService.createEstimate(action.estimate)
          : this.estimateService.createEstimate(action.estimate, action.featureScheduleItems);
        const estimateWbsTrees: WorkBreakdownTree[] = action.estimate.workBreakdownTreeList;

        return serviceResult.pipe(
          map((data) => {
            if (estimateWbsTrees) {
              //retain the reference color for each estimateWbsTree only in estimate state (not on server)
              data.workBreakdownTreeList.forEach((wbsTree) => {
                estimateWbsTrees.filter((x) => x.id === wbsTree.id).map((item) => (wbsTree.color = item.color));
              });
            }
            return new EstimateCreated(data);
          }),
          catchError((error) => {
            console.error('Error', error);
            if (action.isNewEstimatesFeatureEnabled) {
              this.toastService.error(this.translocoService.translate('estimates.saveEstimateError'));
            } else {
              this.apiErrorRaise(error, 'CreateEstimate');
            }
            return of(new EstimateCreateError(error));
          })
        );
      })
    )
  );

  @Effect()
  editEstimate$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.EditEstimate, {
    run: (action: EditEstimate, state: any) => {
      const service = action.isNewEstimatesFeatureEnabled
        ? this.estimateDataService.updateEstimate(action.payload)
        : this.estimateService.createEstimate(action.payload, action.featureScheduleItems);
      return service.pipe(
        mergeMap((data) => {
          const emits: Action[] = [new EstimateEdited(data)];
          const estimate = state.estimates.estimateList.find((estimate) => estimate.id === action.payload.id);
          if (
            action.payload.region === 'US' &&
            action.payload.industry === DiscriminatorIndustry.Mechanical &&
            action.payload.version === 2 &&
            action.payload.laborUnits !== estimate.laborUnits
          ) {
            emits.push(new LaborUnitsChanged(action.payload, estimate.laborUnits));
          } else {
            if (!action.isNewEstimatesFeatureEnabled) {
              this.toastService.success(this.translocoService.translate('estimates.editEstimateStatus'));
            }
            emits.push(new ChangeLaborSavingStatus(false));
          }
          return emits;
        })
      );
    },
    onError: (action: EditEstimate, error) => {
      if (action.isNewEstimatesFeatureEnabled) {
        this.toastService.error(this.translocoService.translate('estimates.saveEstimateError'));
      } else {
        this.apiErrorRaise(error, 'EditEstimate');
      }
      console.error('Error', error);
      return new EditEstimateError(error);
    },
  });

  @Effect()
  revertEditedEstimateLaborUnits$ = this.dataPersistence.pessimisticUpdate(
    EstimatesActionTypes.RevertEditedEstimateLaborUnits,
    {
      run: (action: RevertEditedEstimateLaborUnits, state: EstimatesState) => {
        const service = action.isNewEstimatesFeatureEnabled
          ? this.estimateDataService.updateEstimate(action.payload)
          : this.estimateService.createEstimate(action.payload, action.featureScheduleItems);
        return service.pipe(
          map((data) => {
            return new EstimateEdited(data);
          })
        );
      },
      onError: (action: RevertEditedEstimateLaborUnits, error) => {
        console.error('Error', error);
        this.apiErrorRaise(error, 'RevertEditedEstimateLaborUnits');
        return new EditEstimateError(error);
      },
    }
  );

  @Effect()
  deleteEstimate$ = this.dataPersistence.fetch(EstimatesActionTypes.EstimateDelete, {
    run: (action: EstimateDelete) => {
      const service = action.isNewEstimatesFeatureEnabled ? this.estimateDataService : this.estimateService;
      return service.deleteEstimate(action.id).pipe(mapTo(new EstimateDeleted(action.id)));
    },
    onError: (action: EstimateDelete, error) => {
      console.error('Error', error);
      if (action.isNewEstimatesFeatureEnabled) {
        this.toastService.error(this.translocoService.translate('estimates.deleteEstimateError'));
      } else {
        this.apiErrorRaise(error, 'CreateEstimate');
      }
      return new EstimateDeleteError(error);
    },
  });

  @Effect()
  deleteAllEstimatesForProject$ = this.dataPersistence.fetch(EstimatesActionTypes.DeleteAllEstimatesForProject, {
    run: (action: DeleteAllEstimatesForProject) => {
      return this.estimateDataService.deleteAllEstimatesForProject(action.projectId).pipe(
        mapTo(new DeleteAllEstimatesForProjectSuccess(action.projectId)));
    },
    onError: (action: DeleteAllEstimatesForProject, error) => {
      console.error('Error', error);
      
      this.toastService.error(this.translocoService.translate('estimates.deleteEstimateError'));
     
      return new DeleteAllEstimatesForProjectError(error);
    },
  });


  @Effect()
  duplicateEstimate$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.DuplicateEstimate, {
    run: (action: DuplicateEstimate, state: any) => {
      const service = action.isNewEstimatesFeatureEnabled ? this.estimateDataService : this.estimateService;
      return service
        .duplicateEstimate(action.payload)
        .pipe(mergeMap((data) => [new EstimateDuplicated(action.payload, data)]));
    },
    onError: (action: DuplicateEstimate, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'DuplicateEstimate');
      return new DuplicateEstimateError(error);
    },
  });

  @Effect()
  editEstimateStatus$ = this.dataPersistence.pessimisticUpdate(EstimatesActionTypes.EditEstimateStatus, {
    run: (action: EditEstimateStatus) => {
      const service = action.isNewEstimatesFeatureEnabled
        ? this.estimateDataService.updateEstimate(action.payload)
        : this.estimateService.createEstimate(action.payload, action.featureScheduleItems);
      return service.pipe(
        map((data) => {
          this.toastService.success(this.translocoService.translate('estimates.editEstimateStatus'));
          return new EstimateEdited(data);
        })
      );
    },
    onError: (action: EditEstimateStatus, error) => {
      console.error('Error', error);
      this.apiErrorRaise(error, 'EditEstimateStatus');
      return new EditEstimateError(error);
    },
  });

  constructor(
    private dataPersistence: DataPersistence<EstimatesState>,
    private estimateDataService: EstimateDataService,
    private estimateService: EstimateService,
    private estimatesFacade: EstimatesFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private actions$: Actions<EstimatesAction>
  ) {}

  errorMessage = { customText: '', error: '' };

  private apiErrorRaise(error: any, action: string) {
    if (error instanceof HttpErrorResponse) {
      //Backend returns unsuccessful response codes such as 404, 500 etc.
      console.error('Backend returned status code: ', error.status);
      console.error('Response body:', error.message);
      this.errorMessage.customText = 'Backend returned error message in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    } else {
      //A client-side or network error occurred.
      console.error('A client-side or network error occurred: ', error.message);
      this.errorMessage.customText = 'A client-side or network error occurred in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    }
    this.estimatesFacade.raiseApiError(this.errorMessage);
  }
}

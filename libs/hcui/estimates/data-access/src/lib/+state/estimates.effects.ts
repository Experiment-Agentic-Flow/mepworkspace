import { HcuiEstimate } from './../../../../model/src/lib/models/hcui-estimate';
import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { map, mergeMap, mapTo, switchMap, catchError, withLatestFrom } from 'rxjs/operators';

import { TranslocoService } from '@ngneat/transloco';
import { Action } from '@ngrx/store';
import { Actions, createEffect, ofType } from '@ngrx/effects';

import { DiscriminatorIndustry, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { ToastService } from '@hcworkspace/utils-common';

import * as EstimateActions from './estimates.actions';
import { EstimatesFacade } from './estimates.facade';
import { EstimateService } from '../services/estimate.service';
import { EstimateDataService } from './../services/estimate-data.service';

@Injectable()
export class EstimatesEffects {
  loadEstimates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.loadEstimates),
      switchMap(() => {
        return this.estimateDataService.getEstimates().pipe(
          map((estimatesList) => {
            return EstimateActions.loadEstimatesSuccess({ estimates: estimatesList });
          }),
          catchError((error) => {
            console.error('Estimates Load Error', error);
            this.apiErrorRaise(error, 'loadEstimates');
            return of(EstimateActions.loadEstimatesFailure({ error }));
          })
        );
      })
    )
  );

  loadEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.loadEstimate),
      switchMap((action) => {
        return this.estimateService.getEstimate(action.id).pipe(
          map((data) => {
            return EstimateActions.loadEstimateSuccess({ estimate: data });
          }),
          catchError((error) => {
            console.error('Estimate Load Error', error);
            this.apiErrorRaise(error, 'loadEstimate');
            return of(EstimateActions.loadEstimateFailure({ error }));
          })
        );
      })
    )
  );

  loadThumbNails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.loadThumbNails),
      switchMap((action) => {
        return this.estimateService.getThumbNails(action.estimateIds).pipe(
          map((data) => {
            return EstimateActions.loadThumbNailsSuccess({ drawingViews: data });
          }),
          catchError((error) => {
            console.error('Estimates Thumbnails Error', error);
            this.apiErrorRaise(error, 'loadThumbNails');
            return of(EstimateActions.loadEstimatesFailure({ error }));
          })
        );
      })
    )
  );

  createEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.createEstimate),
      switchMap((action) => {
        const estimateWbsTrees: WorkBreakdownTree[] = (action.estimate as HcuiEstimate).workBreakdownTreeList;

        return this.estimateDataService.createEstimate(action.estimate).pipe(
          map((data) => {
            if (estimateWbsTrees) {
              //retain the reference color for each estimateWbsTree only in estimate state (not on server)
              (data as HcuiEstimate).workBreakdownTreeList.forEach((wbsTree) => {
                estimateWbsTrees.filter((x) => x.id === wbsTree.id).map((item) => (wbsTree.color = item.color));
              });
            }
            return EstimateActions.createEstimateSuccess({ estimate: data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.toastService.error(this.translocoService.translate('estimates.saveEstimateError'));

            return of(EstimateActions.createEstimateFailure({ error }));
          })
        );
      })
    )
  );

  editEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.editEstimate),
      withLatestFrom(this.estimatesFacade.allEstimates$),
      switchMap(([action, estimates]) => {
        return this.estimateDataService.updateEstimate(action.estimate).pipe(
          mergeMap((data) => {
            const emits: Action[] = [EstimateActions.editEstimateSuccess({ estimate: data })];
            const estimate = estimates.find((estimate) => estimate.id === action.estimate.id);
            if (
              action.estimate.region === 'US' &&
              action.estimate.industry === DiscriminatorIndustry.Mechanical &&
              action.estimate.version === 2 &&
              action.estimate.laborUnits !== estimate.laborUnits
            ) {
              emits.push(
                EstimateActions.changeLaborUnits({ estimate: action.estimate, oldLaborUnits: estimate.laborUnits })
              );
            } else {
              emits.push(EstimateActions.changeLaborSavingStatus({ change: false }));
            }
            return emits;
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('estimates.saveEstimateError'));
            console.error('Error', error);

            return of(EstimateActions.editEstimateFailure({ error }));
          })
        );
      })
    )
  );

  revertEditedEstimateLaborUnits$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.revertEditedEstimateLaborUnits),
      switchMap((action) => {
        return this.estimateDataService.updateEstimate(action.estimate).pipe(
          map((data) => {
            return EstimateActions.editEstimateSuccess({ estimate: data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'revertEditedEstimateLaborUnits');
            return of(EstimateActions.editEstimateFailure({ error }));
          })
        );
      })
    )
  );

  deleteEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.deleteEstimate),
      switchMap((action) => {
        return this.estimateDataService.deleteEstimate(action.id).pipe(
          mapTo(EstimateActions.deleteEstimateSuccess({ id: action.id })),
          catchError((error) => {
            console.error('Error', error);
            this.toastService.error(this.translocoService.translate('estimates.deleteEstimateError'));

            return of(EstimateActions.deleteEstimateFailure({ error }));
          })
        );
      })
    )
  );

  deleteAllEstimatesForProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.deleteAllEstimatesForProject),
      switchMap((action) => {
        return this.estimateDataService.deleteAllEstimatesForProject(action.projectId).pipe(
          mapTo(EstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: action.projectId })),
          catchError((error) => {
            console.error('Error', error);
            this.toastService.error(this.translocoService.translate('estimates.deleteEstimateError'));

            return of(EstimateActions.deleteAllEstimatesForProjectFailure({ error }));
          })
        );
      })
    )
  );

  constructor(
    private estimateDataService: EstimateDataService,
    private estimateService: EstimateService,
    private estimatesFacade: EstimatesFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private actions$: Actions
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

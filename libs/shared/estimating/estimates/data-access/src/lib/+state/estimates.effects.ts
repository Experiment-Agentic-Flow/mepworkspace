import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, OnDestroy } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { Subject, of } from 'rxjs';
import { catchError, map, mapTo, mergeMap, switchMap, takeUntil, withLatestFrom } from 'rxjs/operators';
import { aptrinsicConstants } from '../constants/aptrinsic-constants';
import { EstimateDataService } from './../services/estimate-data.service';
import * as EstimateActions from './estimates.actions';
import { EstimatesFacade } from './estimates.facade';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable()
export class EstimatesEffects implements OnInitEffects, OnDestroy {
  private unsubscribe$ = new Subject<void>();

  loadEstimates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.loadEstimates),
      switchMap((action) => {
        return this.estimateDataService.loadCustomerEstimates().pipe(
          map((estimatesList) => {
            let allEstimates = estimatesList;
            const projects = action.userProjects;
            if (projects && projects.length > 0) {
              allEstimates = this.updateProjectNameForEstimates(estimatesList, projects);
            }
            
            return EstimateActions.loadEstimatesSuccess({ estimates: allEstimates });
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
        return this.estimateDataService.getEstimate(action.id).pipe(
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

  createEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.createEstimate),
      switchMap((action) => {
        this.aptrinsicService.aptrinsicTrack(aptrinsicConstants.createEstimateIndustry, {
          [aptrinsicConstants.value]: action.estimate.industry,
        });

        return this.estimateDataService.createEstimate(action.estimate).pipe(
          map((data) => {
            return EstimateActions.createEstimateSuccess({ estimate: data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));

            return of(EstimateActions.createEstimateFailure({ error }));
          })
        );
      })
    )
  );

  editEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.editEstimate),
      withLatestFrom(this.estimatesFacade.allEstimatesInfo$),
      switchMap(([action, estimates]) => {
        return this.estimateDataService.updateEstimate(action.estimate).pipe(
          mergeMap((data) => {
            const emits: Action[] = [
              EstimateActions.editEstimateSuccess({
                estimate: data,
                removeFromActiveEstimates: Boolean(action.removeFromActiveEstimates),
              }),
            ];
            const estimate = estimates.find((estimate) => estimate.id === action.estimate.id);
            if (
              action.estimate.region === 'US' &&
              action.estimate.industry === DiscriminatorIndustry.Mechanical &&
              action.estimate.version === 2 //&&
              // action.estimate.laborUnits !== estimate.laborUnits
            ) {
              //TODO: check if can use CurrentEstimate for comparison
              // emits.push(
              //   EstimateActions.changeLaborUnits({ estimate: action.estimate, oldLaborUnits: estimate.laborUnits })
              // );
            } else {
              emits.push(EstimateActions.changeLaborSavingStatus({ change: false }));
            }
            return emits;
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));
            console.error('Error', error);

            return of(EstimateActions.editEstimateFailure({ error }));
          })
        );
      })
    )
  );

  selectNextEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectNextEstimate),
      withLatestFrom(this.estimatesFacade.selectedEstimate$),
      switchMap(([_action, selectedEstimate]) => {
        return this.estimateDataService.updateEstimate(selectedEstimate).pipe(
          map((estimate) => {
            return EstimateActions.editEstimateSuccess({ estimate });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));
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
            this.toastService.error(this.translocoService.translate('mepEstimates.estimates.deleteEstimateError'));

            return of(EstimateActions.deleteEstimateFailure({ error }));
          })
        );
      })
    )
  );

  constructor(
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: EstimatesFacade,
    protected projectsFacade: ProjectsFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected actions$: Actions,
    protected aptrinsicService: AptrinsicService
  ) {}

  ngrxOnInitEffects(): Action {
    this.setSelectedEstimateProject();

    return { type: EstimateActions.estimatesEffectsInit.type };
  }

  private setSelectedEstimateProject() {
    this.estimatesFacade.selectedEstimateProjectId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedEstimateProjectId) => {
        if (!selectedEstimateProjectId) {
          // nothing to select
          return;
        }

        if (selectedEstimateProjectId === NO_PROJECT) {
          this.projectsFacade.selectProject(NO_PROJECT);
          return;
        }

        this.projectsFacade.getProject(selectedEstimateProjectId);
      });
  }

  errorMessage = { customText: '', error: '' };

  protected apiErrorRaise(error: any, action: string) {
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

  private updateProjectNameForEstimates(estimates, projects) {
    const allEstimatesInfo: EstimateInfo[] = [];

    let projectMap = new Map(projects.map((project) => [project.id, project.name]));

    estimates.forEach((estimate) => {
      let newEstimate = {
        ...estimate,
      };
      newEstimate.hasAccessToProject = true;

      if (projectMap.has(estimate.projectId)) {
        newEstimate.projectName = projectMap.get(estimate.projectId);
      } else if (estimate.projectId) {
        newEstimate.projectName = this.translocoService.translate('mepEstimates.notInvitedToProject');
        newEstimate.hasAccessToProject = false;
      }

      allEstimatesInfo.push(newEstimate);
    });

    return allEstimatesInfo;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}

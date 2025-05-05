import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationFilterState } from '@hcworkspace/shared/estimating/annotations/model';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import { Subject, of } from 'rxjs';
import { catchError, map, mapTo, switchMap, takeUntil, withLatestFrom } from 'rxjs/operators';
import { aptrinsicConstants } from '../constants/aptrinsic-constants';
import { EstimateDataService } from './../services/estimate-data.service';
import * as EstimateActions from './estimates.actions';
import { EstimatesFacade } from './estimates.facade';
import { EstimatesState } from './estimates.reducer';

@Injectable()
export class EstimatesEffects implements OnInitEffects, OnDestroy {
  private unsubscribe$ = new Subject<void>();

  loadAllEstimatesInfo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.loadAllEstimatesInfo),
      switchMap((action) => {
        return this.estimateDataService.loadCustomerEstimates().pipe(
          map((estimatesList: EstimateInfo[]) => {
            let allEstimates = estimatesList;
            const projects = action.userProjects;
            if (projects && projects.length > 0) {
              allEstimates = this.updateProjectDetailsForEstimates(estimatesList, projects);
            }

            return EstimateActions.loadAllEstimatesInfoSuccess({ estimates: allEstimates });
          }),
          catchError((error) => {
            console.log('Estimates Load Error', error);
            this.apiErrorRaise(error, 'loadEstimates');
            return of(EstimateActions.loadAllEstimatesInfoFailure({ error }));
          })
        );
      })
    )
  );

  selectEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectEstimate),
      switchMap((action) => {
        return this.estimateDataService.getEstimate(action.id).pipe(
          map((estimate: Estimate) => {
            this.annotationsApi.updateAnnotationBaseFilters(new AnnotationFilterState());

            return EstimateActions.selectEstimateSuccess({ estimate });
          }),
          catchError((error) => {
            console.log('Estimate Select Error', error);
            this.apiErrorRaise(error, 'selectEstimate');
            return of(EstimateActions.selectEstimateFailure({ error }));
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
          map((estimate: Estimate) => {
            return EstimateActions.createEstimateSuccess({ estimate });
          }),
          catchError((error) => {
            console.log('Error', error);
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
      withLatestFrom(this.estimatesFacade.selectedEstimate$, this.projectsFacade.allUserProjects$),
      switchMap(([action, selectedEstimate, allUserProjects]) => {
        return this.estimateDataService.updateEstimate(action.estimate).pipe(
          map((estimate: Estimate) => {
            let updatedEstimate = estimate;

            if (allUserProjects && allUserProjects.length > 0 && estimate.projectId !== selectedEstimate.projectId) {
              let projectEstimate = this.setProjectDetailsOnEstimate(estimate, allUserProjects);
              updatedEstimate = { ...estimate, ...projectEstimate };
            }

            return EstimateActions.editEstimateSuccess({ estimate: updatedEstimate, showSuccessToast: true });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));
            console.log('Error', error);

            return of(EstimateActions.editEstimateFailure({ error }));
          })
        );
      })
    )
  );

  selectNextEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectNextEstimate),
      map(() => EstimateActions.applyPendingChangesForSelectedEstimate())
    )
  );

  applyPendingChangesForSelectedEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.applyPendingChangesForSelectedEstimate),
      withLatestFrom(this.estimatesFacade.selectedEstimate$),
      switchMap(([action, selectedEstimate]) => {
        const selectedEstimateWithChanges = this.applyPendingUpdate(
          selectedEstimate,
          this.estimatesFacade.pendingUpdate()
        );

        return this.estimateDataService.updateEstimate(selectedEstimateWithChanges).pipe(
          map((estimate: Estimate) => {
            return EstimateActions.applyPendingChangesForSelectedEstimateSuccess({ estimate });
          }),
          catchError((error) => {
            console.log('Error', error);

            return of(EstimateActions.applyPendingChangesForSelectedEstimateFailure());
          })
        );
      })
    )
  );

  setNextEstimate$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.setNextEstimate),
        map(() => {
          this.annotationsApi.updateAnnotationBaseFilters(new AnnotationFilterState());
        })
      ),
    { dispatch: false }
  );

  deleteEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.deleteEstimate),
      switchMap((action) => {
        return this.estimateDataService.deleteEstimate(action.id).pipe(
          mapTo(EstimateActions.deleteEstimateSuccess({ id: action.id })),
          catchError((error) => {
            console.log('Error', error);
            this.toastService.error(this.translocoService.translate('mepEstimates.estimates.deleteEstimateError'));

            return of(EstimateActions.deleteEstimateFailure({ error }));
          })
        );
      })
    )
  );

  constructor(
    protected actions$: Actions,
    protected annotationsApi: AnnotationsApi,
    protected aptrinsicService: AptrinsicService,
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: EstimatesFacade,
    protected projectsFacade: ProjectsFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService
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
      console.log('Backend returned status code: ', error.status);
      console.log('Response body:', error.message);
      this.errorMessage.customText = 'Backend returned error message in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    } else {
      //A client-side or network error occurred.
      console.log('A client-side or network error occurred: ', error.message);
      this.errorMessage.customText = 'A client-side or network error occurred in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    }
    this.estimatesFacade.raiseApiError(this.errorMessage);
  }

  private updateProjectDetailsForEstimates(estimates: EstimateInfo[], projects: ProjectResponse[]) {
    const allEstimatesInfo: EstimateInfo[] = [];

    estimates.forEach((estimate) => {
      allEstimatesInfo.push(this.setProjectDetailsOnEstimate(estimate, projects));
    });

    return allEstimatesInfo;
  }

  private setProjectDetailsOnEstimate(estimate: EstimateInfo, projects: ProjectResponse[]): EstimateInfo {
    let projectMap = new Map(projects.map((project) => [project.id, project.name]));
    let newEstimate = {
      ...estimate,
      hasAccessToProject: true,
    };

    if (projectMap.has(estimate.projectId)) {
      newEstimate.projectName = projectMap.get(estimate.projectId);
    } else if (estimate.projectId) {
      newEstimate.projectName = this.translocoService.translate('mepEstimates.notInvitedToProject');
      newEstimate.hasAccessToProject = false;
    }
    return newEstimate;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private applyPendingUpdate(estimateToUpdate: Estimate, pendingUpdate: EstimatesState['pendingUpdate']): Estimate {
    if (estimateToUpdate.id !== pendingUpdate?.estimateId) {
      return estimateToUpdate;
    }

    const estimate = cloneDeep(estimateToUpdate);
    if (pendingUpdate.subJobs) {
      estimate.subJobs ||= [];
      pendingUpdate.subJobs.forEach((subJob) => {
        const existingIndex = estimate.subJobs.findIndex((s) => s.id === subJob.id);
        if (existingIndex < 0) {
          estimate.subJobs.push(subJob);
        } else {
          estimate.subJobs[existingIndex].name = subJob.name;
        }
      });
    }

    if (pendingUpdate.industry || pendingUpdate.systemOfMeasurement) {
      estimate.measurementSystem = pendingUpdate.systemOfMeasurement;
      estimate.industry = pendingUpdate.industry;
    }

    return estimate;
  }
}

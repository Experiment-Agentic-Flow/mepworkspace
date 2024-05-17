import { Inject, Injectable } from '@angular/core';
import {
  EstimateActions,
  EstimateDataService,
  EstimatesEffects,
} from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  signalrDisconnected,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { EMPTY, merge, of } from 'rxjs';
import { catchError, filter, map, mapTo, mergeMap, switchMap, tap, withLatestFrom, takeUntil } from 'rxjs/operators';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade } from './estimates.facade';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { Action } from '@ngrx/store';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
};

@Injectable()
export class HcuiEstimatesEffects extends EstimatesEffects {
  deleteAllEstimatesForProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.deleteAllEstimatesForProject),
      switchMap((action) => {
        return this.estimateDataService.deleteAllEstimatesForProject(action.projectId).pipe(
          mapTo(HcuiEstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: action.projectId })),
          catchError((error) => {
            console.error('Error', error);
            this.toastService.error(this.translocoService.translate('estimates.deleteEstimateError'));

            return of(HcuiEstimateActions.deleteAllEstimatesForProjectFailure({ error }));
          })
        );
      })
    )
  );

  loadEstimatesByProjectId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.loadEstimatesByProjectId),
      switchMap((action) => {
        return this.estimateDataService.getEstimatesByProjectId(action.projectId).pipe(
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

  createEstimateJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.createEstimateJob),
      switchMap((action) =>
        this.estimateDataService
          .createEstimateJob(action.templateEstimateId, action.estimate, action.isNewProject, action.projectInfo, action.customerForestId)
          .pipe(
            switchMap(() => {
              localStorage.setItem('lastCreatedEstimateId-' + action.userId, action.templateEstimateId);
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                HcuiEstimateActions.createEstimateJobFailed({
                  createEstimateInformation: { success: false, errorMessage: error },
                })
              );
            })
          )
      )
    )
  );

  listenToCreateEstimateJobEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onCreateEstimateSuccess$ = hub
          .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('CreateEstimateCompleted')
          .pipe(
            map((createResult) => {
              return HcuiEstimateActions.createEstimateJobSuccess({ createEstimateInformation: createResult });
            })
          );
        const onCreateEstimateError$ = hub
          .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('CreateEstimateFailed')
          .pipe(
            map((createResult) => {
              return HcuiEstimateActions.createEstimateJobFailed({ createEstimateInformation: createResult });
            })
          );
        return merge(onCreateEstimateSuccess$, onCreateEstimateError$, of(ngrxSignalr.startSignalRHub(hub)));
      })
    )
  );

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      map(() => {
        return HcuiEstimateActions.copyjobOrchestratorDisconnected();
      })
    )
  );

  createEstimateJobFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(HcuiEstimateActions.createEstimateJobFailed),
        tap(() => {
          this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));
        })
      ),
    { dispatch: false }
  );

  loadCustomerEstimates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.loadCustomerEstimates),
      switchMap((action) => {
        return this.estimateDataService.loadCustomerEstimates().pipe(
          map((estimatesList) => {
            const allEstimates = this.updateProjectNameForEstimates(estimatesList, action.userProjects);

            return HcuiEstimateActions.loadCustomerEstimatesSuccess({ allEstimates: allEstimates });
          }),
          catchError((error) => {
            console.error('Load Customer Estimates Error', error);
            this.apiErrorRaise(error, 'loadCustomerEstimates');
            return of(HcuiEstimateActions.loadCustomerEstimatesFailed({ errorMessage: error }));
          })
        );
      })
    )
  );

  getEstimateData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.getEstimateData),
      switchMap((action) => {
        return this.estimateDataService.getEstimate(action.id).pipe(
          map((data) => {
            return HcuiEstimateActions.getEstimateDataSuccess({ estimate: data });
          }),
          catchError((error) => {
            console.error('Estimate Load Error', error);
            this.apiErrorRaise(error, 'getEstimateData');
            return of(HcuiEstimateActions.getEstimateDataFailure({ error }));
          })
        );
      })
    )
  );

  manageEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.manageEstimate),
      switchMap((action) => {
        return this.estimateDataService.getEstimate(action.id).pipe(
          map((data) => {
            return HcuiEstimateActions.manageEstimateSuccess({ managedEstimate: data });
          }),
          catchError((error) => {
            console.error('Manage Estimate Error', error);
            this.apiErrorRaise(error, 'manageEstimate');
            return of(HcuiEstimateActions.manageEstimateFailure({ error }));
          })
        );
      })
    )
  );

  //TODO: this is a hack to edit estimate from the all estimates page. This HcuiEstimateActions.editEstimateFromAllEstimatesPage action should be removed in this refactor HON-25732
  editEstimateFromAllEstimatesPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.editEstimateFromAllEstimatesPage),
      withLatestFrom(this.projectsFacade.allUserProjects$, this.estimatesFacade.managedEstimate$),
      switchMap(([action, allUserProjects, managedEstimate]) => {
        return this.estimateDataService.updateEstimate(action.estimate).pipe(
          mergeMap((data) => {
            let projectName = allUserProjects.find((project) => project.id === data.projectId)?.name;

            const hasAccessToProject = Boolean(projectName  ||  !(!projectName && data.projectId));

            projectName = !hasAccessToProject ? this.translocoService.translate('mepEstimates.notInvitedToProject') : projectName;
            const estimateWithProjectName: HcuiEstimate = {
              ...data,
              projectName,
              hasAccessToProject
            };
            const emits: Action[] = [
              HcuiEstimateActions.editEstimateFromAllEstimatesPageSuccess({
                estimate: estimateWithProjectName,
              }),
            ];
            if (
              action.estimate.region === 'US' &&
              action.estimate.industry === DiscriminatorIndustry.Mechanical &&
              action.estimate.version === 2 &&
              action.estimate.laborUnits !== managedEstimate.laborUnits
            ) {
              emits.push(
                EstimateActions.changeLaborUnits({
                  estimate: action.estimate,
                  oldLaborUnits: managedEstimate.laborUnits,
                })
              );
            } else {
              emits.push(EstimateActions.changeLaborSavingStatus({ change: false }));
            }
            return emits;
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));
            console.error('Error', error);

            return of(HcuiEstimateActions.editEstimateFromAllEstimatesPageFailure({ error }));
          })
        );
      })
    )
  );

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

  constructor(
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: HcuiEstimatesFacade,
    protected projectsFacade: ProjectsFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected actions$: Actions,
    protected aptrinsicService: AptrinsicService,
    protected actionsHub$: Actions<HubAction>,
    protected projectsApi: ProjectsApi,
    @Inject(COPYJOB_SAGA_HUB_HOST_URI_BASE) private copyJobSagaHub
  ) {
    super(
      estimateDataService,
      estimatesFacade,
      projectsFacade,
      toastService,
      translocoService,
      actions$,
      aptrinsicService,
      projectsApi
    );
  }
}

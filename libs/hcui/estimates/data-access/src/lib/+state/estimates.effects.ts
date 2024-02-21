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
import { catchError, filter, map, mapTo, switchMap, takeUntil, tap } from 'rxjs/operators';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade } from './estimates.facade';
import { Action } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';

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

  loadEstimatesWithoutAProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.checkEstimatesWithoutProject),
      switchMap(() => {
        return this.estimateDataService.checkEstimatesWithoutAProject().pipe(
          map((hasEstimatesWithoutProject) => {
            return HcuiEstimateActions.setHasEstimatesWithoutProject({
              hasEstimatesWithoutProject: hasEstimatesWithoutProject,
            });
          }),
          catchError((error) => {
            console.error('Check Estimates Without Project Id Error', error);
            this.apiErrorRaise(error, 'checkEstimatesWithoutProjectId');
            return of(HcuiEstimateActions.hasEstimatesWithoutProjectError({ error }));
          })
        );
      })
    )
  );

  duplicateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.duplicateEstimate),
      switchMap((action) =>
        this.estimateDataService
          .duplicateEstimate(action.estimateIdToCopyFrom, action.estimate, action.isNewProject, action.projectInfo)
          .pipe(
            switchMap(() => {
              localStorage.setItem('lastDuplicateEstimateId-' + action.userId, action.estimateIdToCopyFrom);
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                HcuiEstimateActions.duplicateEstimateFailed({
                  duplicateEstimateInformation: { success: false, errorMessage: error },
                })
              );
            })
          )
      )
    )
  );

  listenToDuplicateEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onDuplicateEstimateSuccess$ = hub
        .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('DuplicateEstimateCompleted')
          .pipe(
            map((duplicateResult) => {
              return HcuiEstimateActions.duplicateEstimateSuccess({ duplicateEstimateInformation: duplicateResult });
            })
          );
        const onDuplicateEstimateError$ = hub
          .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('DuplicateEstimateFailed')
          .pipe(
            map((duplicateResult) => {
              return HcuiEstimateActions.duplicateEstimateFailed({ duplicateEstimateInformation: duplicateResult });
            })
          );
        return merge(onDuplicateEstimateSuccess$, onDuplicateEstimateError$, of(ngrxSignalr.startSignalRHub(hub)));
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

  duplicateEstimateFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(HcuiEstimateActions.duplicateEstimateFailed),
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

  loadAllEstimateData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.loadAllEstimateData),
      switchMap((action) => {
        return this.estimateDataService.getEstimate(action.id).pipe(
          map((data) => {
            return HcuiEstimateActions.loadAllEstimateDataSuccess({ estimate: data });
          }),
          catchError((error) => {
            console.error('Estimate Load Error', error);
            this.apiErrorRaise(error, 'loadAllEstimateData');
            return of(HcuiEstimateActions.loadAllEstimateDataFailure({ error }));
          })
        );
      })
    )
  );

  private updateProjectNameForEstimates(estimates, projects) {
    const allEstimatesInfo: EstimateInfo[] = [];

    let projectMap = new Map(projects.map(project => [project.id, project.name]));

    estimates.forEach(estimate => {
      let newEstimate = {
        ...estimate,
      };

      if (projectMap.has(estimate.projectId)) {
        newEstimate.projectName = projectMap.get(estimate.projectId);
      } else if (estimate.projectId) {
        newEstimate.projectName = this.translocoService.translate('mepEstimates.projectWithoutAccess');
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
    @Inject(COPYJOB_SAGA_HUB_HOST_URI_BASE) private copyJobSagaHub
  ) {
    super(
      estimateDataService,
      estimatesFacade,
      projectsFacade,
      toastService,
      translocoService,
      actions$,
      aptrinsicService
    );
  }

  // ngrxOnInitEffects(): Action {
  //   this.setallSelectedEstimateProject();

  //   return { type: EstimateActions.estimatesEffectsInit.type };
  // }

  // protected setallSelectedEstimateProject() {
  //   this.estimatesFacade.selectedAllEstimateProjectId$
  //     .pipe(takeUntilDestroyed())
  //     .subscribe((selectedEstimateProjectId) => {
  //       if (!selectedEstimateProjectId) {
  //         // nothing to select
  //         return;
  //       }

  //       if (selectedEstimateProjectId === NO_PROJECT) {
  //         this.projectsFacade.selectProject(NO_PROJECT);
  //         return;
  //       }

  //       this.projectsFacade.getProject(selectedEstimateProjectId);
  //     });
  // }
}

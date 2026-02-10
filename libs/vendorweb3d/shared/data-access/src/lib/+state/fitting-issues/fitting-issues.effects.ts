import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dFittingIssuesFacade } from './fitting-issues.facade';
import * as FittingIssuesActions from './fitting-issues.actions';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Action, Store } from '@ngrx/store';
import { StateRestoreService } from '../../services/state-restore/state-restore.service';
import {
  fittingIssuesInitialState,
  Vendorweb3dFittingIssuesState,
} from './fitting-issues.reducer';
import { FittingIssuesService } from '../../services/fitting-issues/fitting-issues.service';
import { getFittingIssuesState } from './fitting-issues.selectors';

@Injectable()
export class Vendorweb3dFittingIssuesEffects {
  constructor(
    protected actions$: Actions,
    protected fittingIssuesFacade: Vendorweb3dFittingIssuesFacade,
    protected stateRestoreService: StateRestoreService,
    protected store: Store<{ fittingIssues: Vendorweb3dFittingIssuesState }>,
    protected fittingIssuesService: FittingIssuesService
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: FittingIssuesActions.fittingIssuesEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FittingIssuesActions.fittingIssuesEffectsInit),
      withLatestFrom(this.store.select(getFittingIssuesState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, fittingIssuesInitialState);

        return FittingIssuesActions.updateFittingIssuesState({ restoredState });
      })
    )
  );

  loadReportIssues$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FittingIssuesActions.loadReportIssues),
      switchMap(() =>
        this.fittingIssuesService.getIssueReports().pipe(
          map((reportIssues) => FittingIssuesActions.loadReportIssuesSuccess({ reportIssues })),
          catchError((error) => of(FittingIssuesActions.loadReportIssuesFailure({ errorMessage: error })))
        )
      )
    )
  );

  reportFittingIssue$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FittingIssuesActions.reportFittingIssue),
      switchMap((action) =>
        this.fittingIssuesService
          .reportFittingIssue(action.formData)
          .pipe(map(() => FittingIssuesActions.reportFittingIssueSuccess()))
      )
    )
  );
}

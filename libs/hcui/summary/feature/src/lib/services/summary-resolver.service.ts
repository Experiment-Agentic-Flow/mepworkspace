import { ActivatedRouteSnapshot, RouterStateSnapshot, Resolve } from '@angular/router';
import { switchMap, take, switchMapTo, filter, tap, withLatestFrom } from 'rxjs/operators';
import { ofType, Actions } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { throwError, merge } from 'rxjs';
import { SummaryActionTypes, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { StateService } from '../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { LogsFacade } from '@hcworkspace/logger';
import { ToastService } from '@hcworkspace/utils-common';

@Injectable({
  providedIn: 'root'
})
export class SummaryResolverService implements Resolve<boolean> {
  constructor(
    private summaryFacade: SummaryFacade,
    private actions$: Actions,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private logsFacade: LogsFacade,
    private toastService: ToastService
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.summaryFacade.loadSummary();
    this.summaryFacade.loadSummaryNotifications();

    const success$ = this.actions$.pipe(
      ofType(SummaryActionTypes.SummaryLoaded),
      switchMapTo(this.summaryFacade.summaryLoaded$),
      filter(loaded => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(SummaryActionTypes.SummaryLoadError),
      withLatestFrom(this.stateService.isFeatureNewSummary$),
      tap(([_, isFeatureNewSummary]) => {
        if (isFeatureNewSummary) {
          this.toastService.error(this.translocoService.translate('newSummary.loadSummaryError'));
        } else {
          this.logsFacade.saveLog(this.translocoService.translate('summary.loadSummary'), 'error');
        }
      }),
      switchMap(([error, _]) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}

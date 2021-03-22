import { ActivatedRouteSnapshot, RouterStateSnapshot, Resolve } from '@angular/router';
import { switchMap, take, switchMapTo, filter, tap } from 'rxjs/operators';
import { ofType, Actions } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { throwError, merge } from 'rxjs';
import { SummaryActionTypes, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { LogsFacade } from '@hcworkspace/logger';
@Injectable({
  providedIn: 'root'
})
export class SummaryResolverService implements Resolve<boolean> {
  constructor(
    private summaryFacade: SummaryFacade,
    private actions$: Actions,
    private translocoService: TranslocoService,
    private logsFacade: LogsFacade,
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.summaryFacade.loadSummary();
    const success$ = this.actions$.pipe(
      ofType(SummaryActionTypes.SummaryLoaded),
      switchMapTo(this.summaryFacade.summaryLoaded$),
      filter(loaded => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(SummaryActionTypes.SummaryLoadError),
      tap((_) => {       
          this.logsFacade.saveLog(this.translocoService.translate('summary.loadSummary'), 'error');        
      }),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}

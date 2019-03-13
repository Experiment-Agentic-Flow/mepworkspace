
import { ActivatedRouteSnapshot, RouterStateSnapshot, Resolve } from "@angular/router";
import { switchMap, take, finalize, switchMapTo, filter, tap } from "rxjs/operators";
import { ofType, Actions } from "@ngrx/effects";
import { Injectable } from "@angular/core";
import { throwError, of, merge } from "rxjs";
import { SummaryFacade } from "../+state/summary.facade";
import { SummaryActionTypes } from "../+state/summary.actions";

@Injectable()
export class SummaryResolverService implements Resolve<boolean> {

  constructor(private summaryFacade: SummaryFacade, private actions$: Actions) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    
    this.summaryFacade.loadSummary();

    const success$ = this.actions$.pipe(
      ofType(SummaryActionTypes.SummaryLoaded),
      switchMapTo(this.summaryFacade.summaryLoaded$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(SummaryActionTypes.SummaryLoadError), switchMap((error) => throwError(error)));

    return merge(success$,error$).pipe(take(1));
  }
}
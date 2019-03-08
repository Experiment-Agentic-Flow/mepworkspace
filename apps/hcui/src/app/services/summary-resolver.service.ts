import { SummaryFacade, SummaryActionTypes } from "@hcworkspace/summary";
import { ActivatedRouteSnapshot, RouterStateSnapshot, Resolve } from "@angular/router";
import { AppBusy } from "../+state/app.actions";
import { switchMap, take, finalize, switchMapTo, filter, tap } from "rxjs/operators";
import { ofType, Actions } from "@ngrx/effects";
import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { AppState } from "../+state/app.reducer";
import { throwError, of, merge } from "rxjs";

@Injectable()
export class SummaryResolverService implements Resolve<boolean> {

  constructor(private summaryFacade: SummaryFacade, private actions$: Actions, private store: Store<AppState>) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    
    this.store.dispatch(new AppBusy(true));
    this.summaryFacade.loadSummary();

    const success$ = this.actions$.pipe(
      ofType(SummaryActionTypes.SummaryLoaded),
      switchMapTo(this.summaryFacade.summaryLoaded$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(SummaryActionTypes.SummaryLoadError), switchMap((error) => throwError(error)));

    return merge(success$,error$).pipe(
      take(1),
      finalize(() => this.store.dispatch(new AppBusy(false))));
  }
}
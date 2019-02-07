import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from "@angular/router";
import { throwError } from "rxjs";
import { Injectable } from "@angular/core";
import { EstimatesFacade, EstimatesActionTypes } from "@hcworkspace/persist";
import { filter, switchMapTo, tap, switchMap, take, race, finalize } from "rxjs/operators";
import { Actions, ofType } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { AppState } from "../+state/app.reducer";
import { AppBusy } from "../+state/app.actions";

@Injectable()
export class EstimatesResolverService implements Resolve<boolean> {

  constructor(private estimatesFacade: EstimatesFacade, private actions$: Actions, private store: Store<AppState>) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    
    this.store.dispatch(new AppBusy(true));
    this.estimatesFacade.loadAll();

    const success$ = this.actions$.pipe(
      ofType(EstimatesActionTypes.EstimatesLoaded),
      switchMapTo(this.estimatesFacade.loaded$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(EstimatesActionTypes.EstimatesLoadError),
      switchMap((error) => throwError(error)),
    )
      
    return success$.pipe(
      race(error$),
      take(1),
      finalize(() => this.store.dispatch(new AppBusy(false))));
  }
}

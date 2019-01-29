import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from "@angular/router";
import { throwError, race } from "rxjs";
import { Injectable } from "@angular/core";
import { EstimatesFacade, EstimatesActionTypes } from "@hcworkspace/persist";
import { filter, switchMapTo, tap, switchMap, take } from "rxjs/operators";
import { Actions } from "@ngrx/effects";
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

    const success$ = this.actions$.ofType(EstimatesActionTypes.EstimatesLoaded).pipe(
      switchMapTo(this.estimatesFacade.loaded$),
      filter(loaded => loaded === true),
      tap(()=> this.store.dispatch(new AppBusy(false)))
    );

    const error$ = this.actions$.ofType(EstimatesActionTypes.EstimatesLoadError).pipe(
      tap(()=> this.store.dispatch(new AppBusy(false))),
      switchMap((error) => throwError(error)),
    )
      
    return race(success$, error$).pipe(take(1))
  }
}

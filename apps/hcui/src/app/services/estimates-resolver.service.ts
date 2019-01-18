import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from "@angular/router";
import { of, throwError, race } from "rxjs";
import { Injectable } from "@angular/core";
import { EstimatesFacade, EstimatesActionTypes } from "@hcworkspace/persist";
import { mapTo, filter, switchMapTo, tap, switchMap } from "rxjs/operators";
import { Actions } from "@ngrx/effects";



@Injectable()
export class EstimatesResolverService implements Resolve<boolean> {

  constructor(private estimatesFacade: EstimatesFacade, private actions$: Actions) {

  }
  
  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    
    this.estimatesFacade.loadAll();

    const success$ = this.actions$.ofType(EstimatesActionTypes.EstimatesLoaded).pipe(
      switchMapTo(this.estimatesFacade.loaded$),
      filter(loaded => loaded === true),
      mapTo(true)
    );

    const error$ = this.actions$.ofType(EstimatesActionTypes.EstimatesLoadError).pipe( switchMap((error) => throwError(error))).take(1);
      
    return race(success$,error$).take(1);
  }

}

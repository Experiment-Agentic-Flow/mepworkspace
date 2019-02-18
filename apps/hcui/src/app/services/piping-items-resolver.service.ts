import { SummaryFacade, SummaryActionTypes } from "@hcworkspace/summary";
import { ActivatedRouteSnapshot, RouterStateSnapshot, Resolve } from "@angular/router";
import { AppBusy } from "../+state/app.actions";
import { switchMap, take, finalize, switchMapTo, filter, race, tap } from "rxjs/operators";
import { ofType, Actions } from "@ngrx/effects";
import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { AppState } from "../+state/app.reducer";
import { throwError, of } from "rxjs";

@Injectable()
export class PipingItemsResolverService implements Resolve<boolean> {

  constructor(private summaryFacade: SummaryFacade, private actions$: Actions, private store: Store<AppState>) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    
    this.store.dispatch(new AppBusy(true));
    this.summaryFacade.loadPipingItems();

    const success$ = this.actions$.pipe(
      tap(()=>'resolver'),
      ofType(SummaryActionTypes.PipingItemsLoaded),
      tap(()=>console.log('piping items loaded action')),
      switchMapTo(this.summaryFacade.pipingItemsLoaded$),
      tap((result)=>console.dir(result)),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(SummaryActionTypes.PipingItemsLoadError), switchMap((error) => throwError(error)));

    return of(1).pipe(tap(()=>console.log('x')),switchMapTo(success$),
      race(error$),
      take(1),
      finalize(() => this.store.dispatch(new AppBusy(false))));
  }
}
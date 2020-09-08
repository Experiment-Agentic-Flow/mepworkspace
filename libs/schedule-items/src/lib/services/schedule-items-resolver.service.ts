import { ActivatedRouteSnapshot, RouterStateSnapshot, Resolve } from "@angular/router";
import { switchMap, take, mapTo, tap, map } from "rxjs/operators";
import { ofType, Actions } from "@ngrx/effects";
import { Injectable } from "@angular/core";
import { throwError, merge, combineLatest } from "rxjs";
import { ScheduleItemsFacade } from "../+state/schedule-items/schedule-items.facade";
import * as ScheduleItemActions from '../+state/schedule-items/schedule-items.actions';

@Injectable()
export class ScheduleItemsResolverService implements Resolve<boolean> {

  constructor(private scheduleItemsFacade: ScheduleItemsFacade, private actions$: Actions) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    this.scheduleItemsFacade.loadAll();

    const itemsSuccess$ = this.actions$.pipe(
      ofType(ScheduleItemActions.scheduleItemsLoadSuccess),
    );
    
    const itemTypesSuccess$ = this.actions$.pipe(
      ofType(ScheduleItemActions.scheduleItemTypesLoadSuccess),
    );

    const loadSuccess$ = combineLatest([itemsSuccess$, itemTypesSuccess$]).pipe(
      mapTo(true),
    );
    const loadError$ = this.actions$.pipe(
      ofType(ScheduleItemActions.scheduleItemsLoadError, ScheduleItemActions.scheduleItemTypesLoadError),
      switchMap((error) => throwError(error))
    );

    const resolveData$ = merge(loadSuccess$, loadError$).pipe(
      take(1),
    );
    return resolveData$;
  }
}
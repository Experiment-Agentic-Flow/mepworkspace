
import { ActivatedRouteSnapshot, RouterStateSnapshot, Resolve } from "@angular/router";
import { switchMap, take, finalize, switchMapTo, filter, tap } from "rxjs/operators";
import { ofType, Actions } from "@ngrx/effects";
import { Injectable } from "@angular/core";
import { throwError, of, merge } from "rxjs";
import * as ItemManagerActions from '../+state/item-manager/item-manager.actions';
import { ItemManagerFacade } from "../+state/item-manager/item-manager.facade";

@Injectable()
export class TakeoffListsResolverService implements Resolve<boolean> {

  constructor(private itemManagerFacade: ItemManagerFacade, private actions$: Actions) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    
    this.itemManagerFacade.loadTakeoffLists();

    const success$ = this.actions$.pipe(
      ofType(ItemManagerActions.loadTakeoffListsSuccess),
      switchMapTo(this.itemManagerFacade.takeoffListsLoaded$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(ItemManagerActions.loadTakeoffListsFailed), switchMap((error) => throwError(error)));

    return merge(success$,error$).pipe(take(1));
  }
}
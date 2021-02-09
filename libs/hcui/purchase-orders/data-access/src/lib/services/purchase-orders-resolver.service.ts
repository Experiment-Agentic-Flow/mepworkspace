import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { merge, Observable, throwError } from 'rxjs';
import { filter, switchMap, take } from 'rxjs/operators';
import { PurchaseOrdersActionTypes } from '../+state/purchase-orders.actions';
import { PurchaseOrdersFacade } from '../+state/purchase-orders.facade';

@Injectable()
export class PurchaseOrdersResolverService implements Resolve<boolean> {
  constructor(private purchaseOrdersFacade: PurchaseOrdersFacade, private actions$: Actions) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    this.purchaseOrdersFacade.loadPurchaseOrders();

    const success$ = this.purchaseOrdersFacade.loadedPurchaseOrdersStatus$.pipe(
      filter((loaded) => loaded),
      take(1)
    );

    const error$ = this.actions$.pipe(
      ofType(PurchaseOrdersActionTypes.LoadPurchaseOrdersFailure),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}

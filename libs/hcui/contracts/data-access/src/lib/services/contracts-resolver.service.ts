import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { filter, take, switchMap } from 'rxjs/operators';
import { merge, throwError, Observable } from 'rxjs';
import { ContractsFacade } from '../+state/contracts.facade';
import { ContractsActionTypes } from '../+state/contracts.actions';

@Injectable()
export class ContractsResolverService implements Resolve<boolean> {
  constructor(private contractsFacade: ContractsFacade, private actions$: Actions) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    this.contractsFacade.loadContracts();

    const success$ = this.contractsFacade.loadedContractsStatus$.pipe(
      filter(loaded => loaded),
      take(1)
    );

    const error$ = this.actions$.pipe(
      ofType(ContractsActionTypes.LoadContractsFailure),
      switchMap(error => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}

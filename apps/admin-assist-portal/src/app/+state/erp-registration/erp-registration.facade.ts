import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ErpRegistrationState } from './erp-registration.reducer';
import { Actions, ofType } from '@ngrx/effects';
import { erpRegistrationQuery } from './erp-registration.selector';
import { ErpRegistrationActionTypes, LoadDistributorErpRegistration } from './erp-registration.actions';

@Injectable({
  providedIn: 'root',
})
export class ErpRegistrationFacade {
  distributorErpRegistration$ = this.store.select(erpRegistrationQuery.getDistributorErpRegistration);
  isLoadDistributorErpRegistrationFailure$ = this.actions$.pipe(
    ofType(ErpRegistrationActionTypes.LoadDistributorErpRegistrationFailure)
  );

  constructor(
    private store: Store<{ state: ErpRegistrationState }>,
    private actions$: Actions
  ) {}

  getDistributorErpRegistration(distributorId: string) {
    this.store.dispatch(new LoadDistributorErpRegistration(distributorId));
  }
}

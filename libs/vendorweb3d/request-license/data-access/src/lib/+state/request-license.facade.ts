import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromRequestLicense from './request-license.reducer';
import { Actions } from '@ngrx/effects';
import * as RequestLicenseActions from './request-license.actions';
import { requestLicenseQuery } from './request-license.selectors';

@Injectable()
export class Vendorweb3dRequestLicenseFacade {
  requestedLicense$ = this.store.select(requestLicenseQuery.selectRequestLicenseData);
  constructor(
    protected store: Store<fromRequestLicense.RequestedLicensePartialState>,
    protected actions$: Actions
  ) {}

  setRequestedLicense(value: boolean): void {
    this.store.dispatch(RequestLicenseActions.setRequestedLicense({ value }));
  }
}

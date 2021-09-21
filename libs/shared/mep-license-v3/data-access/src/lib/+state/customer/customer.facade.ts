import { LicenseType } from './../license/license-type.enum';
import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromCustomer from './customer.reducer';
import * as CustomerActions from './customer.actions';
import { customerQuery } from './customer.selectors';

@Injectable()
export class CustomerFacade {
  loaded$ = this.store.pipe(select(customerQuery.getLoaded));
  allCustomer$ = this.store.pipe(select(customerQuery.getAllCustomer));

  constructor(private store: Store<fromCustomer.CustomerPartialState>) {}

  loadAll() {
    this.store.dispatch(CustomerActions.LoadCustomer({ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }));
  }
}

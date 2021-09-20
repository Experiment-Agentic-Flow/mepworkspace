import { LicenseType } from './../license/license-type.enum';
import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromCustomer from './customer.reducer';
import * as CustomerActions from './customer.actions';
import * as CustomerSelectors from './customer.selectors';

@Injectable()
export class CustomerFacade {
  loaded$ = this.store.pipe(select(CustomerSelectors.getCustomerLoaded));
  allCustomer$ = this.store.pipe(select(CustomerSelectors.getAllCustomer));
  selectedCustomer$ = this.store.pipe(select(CustomerSelectors.getSelected));

  constructor(private store: Store<fromCustomer.CustomerPartialState>) {}

  loadAll() {
    this.store.dispatch(CustomerActions.LoadCustomer({ coreFeature: 'FEA-MEP-CORE', licenseType: LicenseType.EmsNamed }));
  }
}

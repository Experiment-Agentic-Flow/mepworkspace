import { ipAddressQuery } from './ipAddress.selectors';
import { Injectable } from '@angular/core';
import { IpAddressPartialState } from './ipaddress.reducer';
import { Store } from '@ngrx/store';
import { IpAddressLoad } from './ipaddress.actions';

@Injectable({
  providedIn: 'root',
})
export class IpAddressFacade {
  constructor(private store: Store<IpAddressPartialState>) {}
  userIpAddress$ = this.store.select(ipAddressQuery.getIpAddress);

  loadIpAddress() {
    this.store.dispatch(new IpAddressLoad());
  }
}

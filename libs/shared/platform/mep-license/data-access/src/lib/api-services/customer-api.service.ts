import { Injectable, Signal } from '@angular/core';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { CustomerFacade } from '../+state/customer/customer.facade';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { toSignal } from '@angular/core/rxjs-interop';

/**
 * `CustomerApiService`
 * Implements the CustomerApi interface that provides access to customer related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the CustomerApi. It is not intended to be used directly.
 * Consumers should instead inject the CustomerApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class CustomerApiService implements CustomerApi {
  readonly customer: Signal<Customer>;
  readonly selectedCustomerId: Signal<string>;

  constructor(private customerFacade: CustomerFacade) {
    this.customer = toSignal(this.customerFacade.customer$);
    this.selectedCustomerId = toSignal(this.customerFacade.selectedCustomerId$);
  }
}

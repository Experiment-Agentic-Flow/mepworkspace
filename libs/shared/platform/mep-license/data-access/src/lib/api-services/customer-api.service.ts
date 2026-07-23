import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { CustomerFacade } from '../+state/customer/customer.facade';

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
  readonly customer = toSignal(this.customerFacade.customer$);
  readonly customerSelected = this.customerFacade.customerSelected;
  readonly selectedCustomerId = toSignal(this.customerFacade.selectedCustomerId$);
  readonly customerId$ = this.customerFacade.customer$.pipe(
    map((customer) => {
      return customer?.accountId;
    })
  );
  readonly sku$ = this.customerFacade.sku$;
  readonly companyName$ = this.customerFacade.customer$.pipe(map((customer) => customer?.accountName));

  constructor(private customerFacade: CustomerFacade) {}
}

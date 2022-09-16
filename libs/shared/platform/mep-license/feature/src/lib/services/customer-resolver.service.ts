import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { filter, switchMap, take } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class CustomerResolverService implements Resolve<boolean> {
  constructor(private customerFacade: CustomerFacade) {}

  //resolver used to load customer list on route navigation
  //filter is used for showing the customer page when this flow occurs LoadCustomer>CustomerLoaded>ShowCustomerSelection>showCustomerSelection=true;
  resolve(): boolean | Observable<boolean> | Promise<boolean> {
    this.customerFacade.loadCustomersToSelect();
    return this.customerFacade.showCustomerSelection$.pipe(
      filter((showCustomerSelection) => showCustomerSelection === true),
      take(1),
      switchMap((showCustomerSelection) => of(showCustomerSelection))
    );
  }
}

import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, take, switchMap } from 'rxjs/operators';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access'
@Injectable({
  providedIn: 'root'
})
export class CustomerResolverService implements Resolve<boolean> {
  constructor(private customerFacade: CustomerFacade) {}

  //resolver used to load customer list on route navigation
  //filter is used for showing the customer page when this flow occurs LoadCustomer>CustomerLoaded>ShowCustomerSelection>showCustomerSelection=true;
  resolve(): boolean | Observable<boolean> | Promise<boolean> {
    this.customerFacade.loadAll();
    debugger;
    return true;
    // return this.customerFacade.showCustomerSelection$.pipe(
    //   filter(showCustomerSelection => showCustomerSelection === true),
    //   take(1),
    //   switchMap(showCustomerSelection => of(showCustomerSelection))
    // );
  }
}

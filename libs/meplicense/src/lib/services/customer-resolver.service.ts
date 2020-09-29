import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, take, switchMap } from 'rxjs/operators';
import { MepLicenseApi } from '../publicapi/mep-license-api.service';

@Injectable({
  providedIn: 'root'
})
export class CustomerResolverService implements Resolve<boolean> {
  constructor(private mepLicenseApi: MepLicenseApi) {}

  //resolver used to load customer list on route navigation
  //filter is used for showing the customer page when this flow occurs LoadCustomer>CustomerLoaded>ShowCustomerSelection>showCustomerSelection=true;
  resolve(): boolean | Observable<boolean> | Promise<boolean> {
    this.mepLicenseApi.loadCustomerList();
    return this.mepLicenseApi.showCustomerSelection$.pipe(
      filter(showCustomerSelection => showCustomerSelection === true),
      take(1),
      switchMap(showCustomerSelection => of(showCustomerSelection))
    );
  }
}

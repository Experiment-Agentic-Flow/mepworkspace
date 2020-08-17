import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, take, switchMap } from 'rxjs/operators';
import { MepLicenseApi } from '../publicapi/MepLicenseApi';

@Injectable({
  providedIn: 'root'
})
export class CustomerResolverService implements Resolve<boolean> {
  constructor(private mepLicenseApi: MepLicenseApi) {}

  resolve(): boolean | Observable<boolean> | Promise<boolean> {
    this.mepLicenseApi.loadCustomerList();
    return this.mepLicenseApi.showCustomerSelection$.pipe(
      filter(showCustomerSelection$ => showCustomerSelection$ === true),
      take(1),
      switchMap(showCustomerSelection$ => of(showCustomerSelection$))
    );
  }
}

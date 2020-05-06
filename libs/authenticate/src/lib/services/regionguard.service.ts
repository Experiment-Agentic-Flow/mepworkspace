import { switchMap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable, of, combineLatest } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { MepLicenseApi } from '@hcworkspace/meplicense';

@Injectable({
  providedIn: 'root'
})
export class RegionGuardService implements CanActivate {
  constructor(private customerFacade: CustomerFacade, private router: Router, private mepLicenseApi: MepLicenseApi) {}

  canActivate(): Observable<boolean> {
    return combineLatest(
      this.customerFacade.selectedCustomer$,
      this.customerFacade.companySettings$,
      this.customerFacade.isCompanySettingsPending$,
      this.mepLicenseApi.featureFlagsLoaded$
    ).pipe(
      filter(
        ([customer, settings, _, flagsWithoutGroupLoaded]) =>
          customer != null && customer.accountId != null && settings != null && flagsWithoutGroupLoaded
      ),
      switchMap(([customer, companySettings, isCompanySettingsPending]) => {
        if (companySettings.region && companySettings.region.length > 0) {
          return of(true);
        } else {
          if (!isCompanySettingsPending) {
            this.customerFacade.loadCompanySettings(customer.accountId);
          }
          return this.customerFacade.companySettings$.pipe(
            filter(companySettings => companySettings.region != null),
            map(companySettings => {
              if (companySettings.region && companySettings.region.length > 0) {
                return true;
              }
              this.router.navigate(['region']);
              return false;
            })
          );
        }
      })
    );
  }
}

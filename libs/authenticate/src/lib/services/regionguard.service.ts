import { switchMap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable, of, combineLatest } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { MepLicenseApi } from '@hcworkspace/meplicense';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

@Injectable({
  providedIn: 'root'
})
export class RegionGuardService implements CanActivate {
  constructor(private customerFacade: CustomerFacade, private appSettingsFacade: ApplicationSettingsFacade, private router: Router, private mepLicenseApi: MepLicenseApi) {}

  canActivate(): Observable<boolean> {
    return combineLatest(
      this.customerFacade.selectedCustomer$,
      this.appSettingsFacade.companySettings$,
      this.appSettingsFacade.isCompanySettingsPending$,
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
            this.appSettingsFacade.loadCompanySettings(customer.accountId);
          }
          return this.appSettingsFacade.companySettings$.pipe(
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

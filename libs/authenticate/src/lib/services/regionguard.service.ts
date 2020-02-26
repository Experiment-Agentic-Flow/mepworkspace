import { switchMap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { CustomerFacade } from '@hcworkspace/persist';
import { Observable, of, combineLatest } from 'rxjs';
import { map, filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RegionGuardService implements CanActivate {
  constructor(private customerFacade: CustomerFacade, private router: Router) {}

  canActivate(): Observable<boolean> {
    return combineLatest(
      this.customerFacade.selectedCustomer$,
      this.customerFacade.companySettings$,
      this.customerFacade.isCompanySettingsPending$
    ).pipe(
      filter(([customer, settings, _]) => customer != null && settings != null && customer.accountId != null),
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

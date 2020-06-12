import { switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Observable, of, combineLatest } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { AppSettingsStateService } from '../application-services/state.service';
import { ApplicationSettingsFacade } from '../+state/application-settings.facade';

@Injectable({
  providedIn: 'root'
})
export class RegionGuardService implements CanActivate {
  constructor(
    private appSettingsStateService: AppSettingsStateService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private router: Router
  ) {}
  canActivate(): Observable<boolean> {
    return combineLatest(
      this.appSettingsStateService.selectedCustomer$,
      this.appSettingsFacade.companySettings$,
      this.appSettingsFacade.isCompanySettingsPending$,
      this.appSettingsStateService.featureFlagsLoaded$
    ).pipe(
      filter(
        ([customer, companySettings, _, flagsWithoutGroupLoaded]) =>
          customer != null && customer.accountId != null && companySettings != null && flagsWithoutGroupLoaded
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

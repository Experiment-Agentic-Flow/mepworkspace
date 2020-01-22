import { Region, Customer } from '../../+state/license/customer.reducer';
import { UKSettings, USSettings, CASettings } from '../models/company-settings.model';
import { Injectable } from '@angular/core';
import { take, filter, map } from 'rxjs/operators';
import { CustomerFacade } from '../../+state/license/customer.facade';
import { StateService } from '../../aplication-services/state.service';
import { LuckinsCustomer } from '@hcworkspace/luckinsmodule';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RegionalSettingsService {
  accountName: string;
  constructor(private customerFacade: CustomerFacade, private persistStateService: StateService) {
    this.customerFacade.selectedCustomer$
      .pipe(
        filter(customer => customer != null),
        take(1)
      )
      .subscribe((customer: Customer) => (this.accountName = customer.accountName));
  }

  public buildSettings(region: Region): Observable<any> {
    switch (region) {
      case 'UK': {
        return this.persistStateService.createCustomer(this.accountName).pipe(
          map((luckinsCustomer: LuckinsCustomer) => {
            const ukSettings: UKSettings = {
              luckinsIdentifier: luckinsCustomer.identifier
            };
            return ukSettings;
          })
        );
      }
      case 'US': {
        return of(new USSettings());
      }
      case 'CA': {
        return of(new CASettings());
      }
      default: {
        return of(new USSettings());
      }
    }
  }
}

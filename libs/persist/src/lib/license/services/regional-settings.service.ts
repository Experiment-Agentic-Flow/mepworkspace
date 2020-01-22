import { Region, Customer } from '../../+state/license/customer.reducer';
import { UKSettings, USSettings, CASettings } from '../models/company-settings.model';
import { Injectable } from '@angular/core';
import { take, filter } from 'rxjs/operators';
import { CustomerFacade } from '../../+state/license/customer.facade';
import { StateService } from '../../aplication-services/state.service';
import { LuckinsCustomer } from '@hcworkspace/luckinsmodule';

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

  public buildSettings(region: Region): UKSettings | USSettings | CASettings {
    switch (region) {
      case 'UK': {
        let ukSettings = new UKSettings();
        this.persistStateService
          .createCustomer(this.accountName)
          .pipe(take(1))
          .subscribe((luckinsCustomer: LuckinsCustomer) => {
            ukSettings.luckinsIdentifier = luckinsCustomer.identifier;
          });

        return ukSettings;
      }
      case 'US': {
        return new USSettings();
      }
      case 'CA': {
        return new CASettings();
      }
      default: {
        return new USSettings();
      }
    }
  }
}

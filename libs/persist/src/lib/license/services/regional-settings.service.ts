
import { Region, Customer } from '../../+state/license/customer.reducer';
import { UKSettings, USSettings, CASettings } from '../models/company-settings.model';
import { Injectable } from '@angular/core';
import { take, map } from 'rxjs/operators';
import { CustomerFacade } from '../../+state/license/customer.facade';
import { StateService } from '../../aplication-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class RegionalSettingsService {
  accountName: string;
  constructor(private customerFacade: CustomerFacade, private persistStateService: StateService) {
    this.customerFacade.selectedCustomer$
      .pipe(take(1))
      .subscribe((customer: Customer) => (this.accountName = customer.accountName));
  }

  public buildSettings(region: Region): UKSettings | USSettings | CASettings {
    switch (region) {
      case 'UK': {
        let ukSettings = new UKSettings();
        //TODO: check if luckinsIdentifier is already in CompanySettings state
        this.persistStateService.createCustomer(this.accountName).pipe(
          take(1),
          map((identifier: string) => {
            ukSettings.luckinsIdentifier = identifier;
            return ukSettings;
          })
        );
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

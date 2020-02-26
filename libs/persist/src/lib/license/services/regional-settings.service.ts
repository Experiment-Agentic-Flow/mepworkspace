
import { UKSettings, USSettings, CASettings } from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { filter, map, switchMap } from 'rxjs/operators';
import { CustomerFacade } from '../../+state/license/customer.facade';
import { StateService } from '../../application-services/state.service';
import { Observable, of, combineLatest } from 'rxjs';
import { Region } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class RegionalSettingsService {
  constructor(private customerFacade: CustomerFacade, private persistStateService: StateService) { }

  public buildSettings(region: Region): Observable<any> {
    switch (region) {
      case 'UK': {
        return combineLatest(
          this.customerFacade.selectedCustomer$
        ).pipe(
          filter(([customer]) => customer != null),
          switchMap(([customer]) => {
           return combineLatest([this.persistStateService.createLuckinsCustomer(customer.accountName),this.persistStateService.createContractManagementDb()]).
           pipe(map(([identifier, isLinked]) => {
            this.validateSettings(identifier, isLinked);
            const ukSettings: UKSettings = {
              luckinsIdentifier: identifier,
              contractManagementEnabled: isLinked
            };
            return ukSettings;
           }))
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

  private validateSettings(identifier: string, isLinked: boolean) {
    if (identifier == null) {
      throw new Error("Luckins identifier is invalid!");
    }
    if (isLinked == null) {
      throw new Error("Contract management database creation failed!");
    }
  }
}

import { UKSettings, USSettings, CASettings, CHSettings } from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { filter, map, switchMap } from 'rxjs/operators';
import { CustomerFacade } from '../../../../persist/src/lib/+state/license/customer.facade';
import { StateService } from '../../../../persist/src/lib/application-services/state.service';
import { Observable, of, combineLatest } from 'rxjs';
import { Region } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class RegionalSettingsService {
  isSwissRegionFeature: boolean;
  constructor(private customerFacade: CustomerFacade, private persistStateService: StateService) {}

  public buildSettings(region: Region): Observable<any> {
    switch (region) {
      case 'CH':
      case 'UK': {
        const commonSettings$ = this.buildEUCommonSettings(region);
        return commonSettings$.pipe(
          map(([identifier, isLinked]) => {
            this.validateSettings(identifier, isLinked);
            const settings: UKSettings | CHSettings = {
              luckinsIdentifier: identifier,
              contractManagementEnabled: isLinked
            };
            return settings;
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
      throw new Error('Luckins identifier is invalid!');
    }
    if (isLinked == null) {
      throw new Error('Contract management database creation failed!');
    }
  }

  private buildEUCommonSettings(region: Region) {
    return this.customerFacade.selectedCustomer$.pipe(
      filter(customer => customer != null),
      switchMap(customer => {
        return combineLatest([
          this.persistStateService.createLuckinsCustomer(customer.accountName),
          region === 'UK' ? this.persistStateService.createContractManagementDb() : of(false)
        ]);
      })
    );
  }
}

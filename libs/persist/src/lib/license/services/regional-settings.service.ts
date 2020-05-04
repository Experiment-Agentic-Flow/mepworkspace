import { UKSettings, USSettings, CASettings, CHSettings } from '@hcworkspace/data-models/estimate-models';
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
  isSwissRegionFeature: boolean;
  constructor(private customerFacade: CustomerFacade, private persistStateService: StateService) {}

  public buildSettings(region: Region): Observable<any> {
    switch (region) {
      case 'CH': {
        const commonSettings$ = this.buildEUCommonSettings(region);
        return commonSettings$.pipe(
          map(([identifier]) => {
            if (identifier == null) {
              throw new Error('Luckins identifier is invalid!');
            }
            const settings: CHSettings = <any>{
              luckinsIdentifier: identifier
            };
            return settings;
          })
        );
      }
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
        if (region === 'CH') {
          return combineLatest([this.persistStateService.createLuckinsCustomer(customer.accountName)]);
        }
        return combineLatest([
          this.persistStateService.createLuckinsCustomer(customer.accountName),
          this.persistStateService.createContractManagementDb()
        ]);
      })
    );
  }
}

import {
  USSettings,
  CASettings,
  EUSettings,
  Region,
  RegionalSettings,
  CHSettings
} from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { filter, map, switchMap } from 'rxjs/operators';
import { Observable, of, combineLatest } from 'rxjs';
import { AppSettingsStateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class RegionalSettingsService {
  isSwissRegionFeature: boolean;
  constructor(private appSettingsStateService: AppSettingsStateService) {}

  public buildSettings(region: Region, existingRegionSettings: RegionalSettings = null): Observable<any> {
    //if you are in the edit mode, return the existing regional settings
    if (existingRegionSettings) {
      return of(existingRegionSettings);
    }
    //else follow the flow of creating new settings.
    switch (region) {
      case 'UK': {
        const commonSettings$ = this.buildEUCommonSettings();
        return commonSettings$.pipe(
          map(([identifier, isLinked]) => {
            this.validateSettings(identifier, isLinked);
            const settings: EUSettings = {
              luckinsIdentifier: identifier,
              contractManagementEnabled: isLinked
            };
            return settings;
          })
        );
      }
      case 'CH': {
        const commonSettings$ = this.buildCHCommonSettings();
        return commonSettings$.pipe(
          map(([identifierDE, identifierFR, isLinked]) => {
            this.validateCHSettings(identifierDE, identifierFR, isLinked);
            const settings: CHSettings = {
              DECH: {
                luckinsIdentifier: identifierDE               
              },              
              FRCH: {
                luckinsIdentifier: identifierFR
              },  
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

  private validateCHSettings(identifierDE: string, identifierFR: string, isLinked: boolean) {
    if (identifierDE == null) {
      throw new Error('Luckins identifier is invalid for swiss german language!');
    }
    if (identifierFR == null) {
      throw new Error('Luckins identifier is invalid for swiss french language!');
    }
    if (isLinked == null) {
      throw new Error('Contract management database creation failed!');
    }
  }

  private buildEUCommonSettings() {
    return this.appSettingsStateService.selectedCustomer$.pipe(
      filter(customer => customer != null),
      switchMap(customer => {
        return combineLatest([
          this.appSettingsStateService.createLuckinsCustomer(customer.accountName, 'UK'),          
          this.appSettingsStateService.createContractManagementDb(customer.accountName,'UK')
        ]);
      })
    );
  }

  private buildCHCommonSettings() {
    return this.appSettingsStateService.selectedCustomer$.pipe(
      filter(customer => customer != null),
      switchMap(customer => {
        return combineLatest([
          this.appSettingsStateService.createLuckinsCustomer(customer.accountName, 'DECH'),
          this.appSettingsStateService.createLuckinsCustomer(customer.accountName, 'FRCH'),
          this.appSettingsStateService.createContractManagementDb(customer.accountName,'CH')
        ]);
      })
    );
  }
}

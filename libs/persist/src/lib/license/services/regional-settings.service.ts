import { Region } from '../../+state/license/customer.reducer';
import { UKSettings, USSettings, CASettings } from '../models/company-settings.model';
import { Injectable } from '@angular/core';
import { filter, map, switchMap, take } from 'rxjs/operators';
import { CustomerFacade } from '../../+state/license/customer.facade';
import { StateService } from '../../application-services/state.service';
import { Observable, of, combineLatest } from 'rxjs';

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
           return combineLatest([this.persistStateService.createLuckinsCustomer(customer.accountName),this.persistStateService.createJasperDatabase()]).
           pipe(map(([identifier, isLinked]) => {
            const ukSettings: UKSettings = {
              luckinsIdentifier: identifier,
              isLinkedToJasper: isLinked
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
}

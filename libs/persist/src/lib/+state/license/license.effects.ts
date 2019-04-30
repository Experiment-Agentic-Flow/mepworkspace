 
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { LicenseState } from './license.reducer';
 
import {
  LoadSingleLicense,
  LicenseLoadError,
  LicenseActionTypes,
  LicenseSingleLoaded,
  MaterialsAndItemsSeededTenant,
  AcquireCustomerClaim,
  CustomerClaimAcquired,
  CustomerClaimError
} from './license.actions';
import { map, switchMap } from 'rxjs/operators';
import { RestLicenseService } from '../../license/services/rest-license.service';
import { RestConfigureService } from '../../config/services/rest-configure.service';

@Injectable()
export class LicenseEffects {
   @Effect()
  loadLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LoadSingleLicense, {
    run: (single: LoadSingleLicense, state: LicenseState) => {
      return this.restlicenseService.getLicense(single.customerId, single.sku).pipe(map (data => {
        return new LicenseSingleLoaded(data)
      }));
    },
    onError: (action: LoadSingleLicense, error) => {
      console.error('Error', error);
      return new LicenseLoadError(error);
    }
  }); 
  @Effect()
  loadedLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LicenseSingleLoaded, {
    run: (single: LicenseSingleLoaded, state: LicenseState) => {
      return this.restConfigureService.saveConfigureMaterialsandItemsSeed().pipe(map (data => {
        return new MaterialsAndItemsSeededTenant;
      }));
    },
    onError: (action: LicenseSingleLoaded, error) => {
      console.error('Error', error);
      return new LicenseLoadError(error);
    }
  });

  @Effect()
  acquireCustomerClaim$ = this.actions$
    .pipe(ofType(LicenseActionTypes.AcquireCustomerClaim), map((action: AcquireCustomerClaim) => action.payload),
      switchMap(customerId => this.restlicenseService.addCustomerClaim(customerId).pipe(map(data => {
        return new CustomerClaimAcquired();
    })))
  );


  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>, 
    private restlicenseService: RestLicenseService, 
    private restConfigureService : RestConfigureService
  ) {}
}

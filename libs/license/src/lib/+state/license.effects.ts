 
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { RestLicenseService } from './../services/rest-license.service';
import { LicenseState } from './license.reducer';
 
import {
  LoadLicense,
  LoadSingleLicense,
  LicenseLoaded,
  LicenseLoadError,
  LicenseActionTypes,
  LicenseSingleLoaded
} from './license.actions';
import { map } from 'rxjs/operators';

@Injectable()
export class LicenseEffects {
   @Effect()
  loadLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LoadSingleLicense, {
    run: (single: LoadSingleLicense, state: LicenseState) => {

      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.restlicenseService.getLicense(single.customerId, single.sku).pipe(map (data => {
        return new LicenseSingleLoaded(data)
      }));
    },
    onError: (action: LoadSingleLicense, error) => {
      console.error('Error', error);
      return new LicenseLoadError(error);
    }
  }); 


  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>, 
    private restlicenseService: RestLicenseService, 
  ) {}
}

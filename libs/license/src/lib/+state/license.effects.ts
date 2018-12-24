 
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { RestLicenseService } from '../services/rest-license.service';
import { LicenseState } from './license.reducer';
 
import {
  LoadLicense,
  LoadSingleLicense,
  LicenseLoaded,
  LicenseLoadError,
  LicenseActionTypes,
  LicenseSingleLoaded,
  MaterialsSeeded,
  ItemsSeeded
} from './license.actions';
import { map } from 'rxjs/operators';
import { RestConfigureService } from '@hcworkspace/persist';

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
      return this.restConfigureService.saveConfigureMaterials().pipe(map (data => {
        return new MaterialsSeeded;
      }));
    },
    onError: (action: LicenseSingleLoaded, error) => {
      console.error('Error', error);
      return new LicenseLoadError(error);
    }
  });
  @Effect()
  materialsSeeded$ = this.dataPersistence.fetch(LicenseActionTypes.MaterialsSeeded, {
    run: (single: MaterialsSeeded, state: LicenseState) => {
      return this.restConfigureService.saveConfigureItems().pipe(map (data => {
        return new ItemsSeeded;
      }));
    },
    onError: (action: MaterialsSeeded, error) => {
      console.error('Error', error);
      return new LicenseLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>, 
    private restlicenseService: RestLicenseService, 
    private restConfigureService : RestConfigureService
  ) {}
}

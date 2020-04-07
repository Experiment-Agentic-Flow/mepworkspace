import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { LicenseState } from './license.reducer';

import {
  LicenseLoadError,
  LicenseActionTypes,
  ValidateLicense,
  LicenseValid
} from './license.actions';
import { map, switchMap, catchError, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { TeklaLicenseService } from '@hcworkspace/teklalicense';

@Injectable()
export class LicenseEffects {
  @Effect()
  validateLicense$ = this.actions$.pipe(
    ofType(LicenseActionTypes.ValidateLicense),
    map((action: ValidateLicense) => action),
    switchMap((action) => {
      return this.teklalicenseService.validateLicense().pipe(
        map(result => {
          return new LicenseValid();
        }),
        catchError(() => {
          return of(new LicenseLoadError(''))
        })
      )
    })
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>,
    private teklalicenseService: TeklaLicenseService
  ) { }
}

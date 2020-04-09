import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { LicenseState } from './license.reducer';
import {
  ActivateLicenseError,
  LicenseActionTypes,
  ActivateLicense,
  LicenseActivated
} from './license.actions';
import { map, switchMap, catchError, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { TeklaLicenseService } from '@hcworkspace/teklalicense';

@Injectable()
export class LicenseEffects {

  @Effect()
  validateLicense$ = this.actions$.pipe(
    ofType(LicenseActionTypes.ActivateLicense),
    map((action: ActivateLicense) => action),
    switchMap((action) => {
      return this.teklalicenseService.activateLicense().pipe(
        map(result => {
          return new LicenseActivated();
        }),
        catchError(() => {
          return of(new ActivateLicenseError(''))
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

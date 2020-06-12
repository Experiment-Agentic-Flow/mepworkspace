import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { LicenseState } from './license.reducer';
import {
  LicenseActionTypes,
  ActivateLicense,
  LicenseActivated
} from './license.actions';
import { map, switchMap, catchError } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import { TeklaLicenseService } from '@hcworkspace/teklalicense';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable()
export class LicenseEffects {

  @Effect()
  activateLicense$ = this.actions$.pipe(
    ofType(LicenseActionTypes.ActivateLicense),
    map((action: ActivateLicense) => action),
    switchMap((action) => {
      return this.teklalicenseService.activateLicense().pipe(
        map(result => {
          return new LicenseActivated();
        }),
        catchError(error => this.handleError('Activate License', error))
      )
    })
  );

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>,
    private teklalicenseService: TeklaLicenseService,
    private logsFacade: LogsFacade
  ) { }
}

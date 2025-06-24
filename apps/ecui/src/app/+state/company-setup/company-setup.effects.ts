import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Observable, of, timer } from 'rxjs';
import { catchError, filter, map, switchMap, takeUntil } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import * as CompanySetupActions from './company-setup.actions';
import { CustomerActions } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable()
export class CompanySetupEffects {
  constructor(
    private actions$: Actions,
    private httpClient: HttpClient
  ) {}
  // Effect that triggers the import when a new customer is selected
  startImportOnCustomerSelected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      map(() => CompanySetupActions.importInProgress())
    )
  );

  // Effect that handles starting the import
  startImport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CompanySetupActions.importInProgress),
      switchMap(() => this.importCompanyDataAndCheckStatus().pipe(
        map(status => {
          if (status === 'Completed') {
            return CompanySetupActions.importCompleted();
          }
          return CompanySetupActions.pollImportStatus();
        }),
        catchError(_ => of(CompanySetupActions.importCompleted()))
      ))
    )
  );

  // Effect that handles polling the import status
  pollImportStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CompanySetupActions.pollImportStatus),
      switchMap(() => {
        const pollInterval = 2000;
        const maxDuration = 120000;
        
        // Create a timer for the maximum duration
        const maxDurationTimer$ = timer(maxDuration);
        
        return timer(0, pollInterval).pipe(
          // Stop polling once maxDuration is reached
          takeUntil(maxDurationTimer$),
          // Check status on each interval
          switchMap(() => this.importCompanyDataAndCheckStatus()),
          // Continue until status is "Completed"
          filter(status => status === 'Completed' || status === 'In progress'),
          // Map to appropriate actions
          map(status => {
            if (status === 'Completed') {
              return CompanySetupActions.importCompleted();
            }
            return CompanySetupActions.pollImportStatus();
          }),
          // Complete the observable once "Completed" is received
          takeUntil(this.actions$.pipe(
            ofType(CompanySetupActions.importCompleted)
          )),
          catchError(_ => of(CompanySetupActions.importCompleted()))
        );
      })
    )
  );

  /**
   * Calls the backend API endpoint that both initiates and checks the import process
   * 
   * @returns Observable<string> with the current status from the backend
   */
  private importCompanyDataAndCheckStatus(): Observable<string> {
    return this.httpClient.post<string>(`${environment.costLibraryURI}/companysetup`, {});
  }
}

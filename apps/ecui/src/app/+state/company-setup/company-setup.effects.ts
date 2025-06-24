import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of, timer } from 'rxjs';
import { catchError, filter, map, switchMap, takeUntil } from 'rxjs/operators';
import * as CompanySetupActions from './company-setup.actions';
import { CustomerActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { CompanySetupService } from '../../services/company-setup/company-setup.service';

@Injectable()
export class CompanySetupEffects {
  constructor(
    private actions$: Actions,
    private companySetupService: CompanySetupService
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
      switchMap(() => this.companySetupService.importCompanyDataAndCheckStatus().pipe(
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
          switchMap(() => this.companySetupService.importCompanyDataAndCheckStatus()),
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
}

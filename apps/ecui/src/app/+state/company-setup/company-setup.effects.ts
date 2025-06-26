import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { forkJoin, of, timer } from 'rxjs';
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
      map(() =>
      {
        return CompanySetupActions.importInProgress();
      }),
    )
  );

  // Effect that handles starting the import
  startImport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CompanySetupActions.importInProgress),
      switchMap(() => {
        // Start both imports in parallel
        return forkJoin({
          costLibrary: this.companySetupService.importCostLibraryCompanyDataAndCheckStatus(),
          units: this.companySetupService.importUnitsCompanyDataAndCheckStatus()
        }).pipe(
          map(({ costLibrary, units }) => {
            // An array to collect actions based on import status
            const actions = [];
            
            // If both imports are completed immediately, add importCompleted action
            if (costLibrary === 'Completed' && units === 'Completed') {
              actions.push(CompanySetupActions.importCompleted());
              return actions;
            }

            // Check cost library status and add appropriate action
            if (costLibrary === 'Completed') {
              console.log('Cost Library import completed immediately');
              actions.push(CompanySetupActions.costLibraryImportCompleted());
            } else {
              console.log('Starting Cost Library import polling');
              actions.push(CompanySetupActions.pollImportStatusCostLibrary());
            }
            
            // Check units status and add appropriate action
            if (units === 'Completed') {
              console.log('Units import completed immediately');
              actions.push(CompanySetupActions.unitsImportCompleted());
            } else {
              console.log('Starting Units import polling');
              actions.push(CompanySetupActions.pollImportStatusUnits());
            }
            
            return actions;
          }),
          // Switch to handle multiple actions by emitting them in sequence
          switchMap(actions => {
            // If we have actions to dispatch, return them as a sequence
            if (actions.length > 0) {
              return of(...actions);
            }
            // Fallback (should never happen as we always have at least one action)
            return of(CompanySetupActions.importCompleted());
          }),
          catchError(_ => of(CompanySetupActions.importCompleted()))
        );
      })
    )
  );

  // Poll for Cost Library import status
  pollImportStatusCostLibrary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CompanySetupActions.pollImportStatusCostLibrary),
      switchMap(() => {
        const pollInterval = 12000;
        console.log('Polling for Cost Library import status every 12 seconds');
        return timer(0, pollInterval).pipe(
          switchMap(() => this.companySetupService.importCostLibraryCompanyDataAndCheckStatus()),
          // Continue until status is "Completed"
          filter(status => status === 'Completed' || status === 'In progress'),
          // Map to appropriate actions
          map(status => {
            if (status === 'Completed') {
              console.log('Cost Library import completed');
              return CompanySetupActions.costLibraryImportCompleted();
            }
            console.log('Current status for Cost Library import:', status);
            return CompanySetupActions.pollImportStatus(); // Continue polling
          }),
          // Complete the observable once "Completed" is received
          takeUntil(this.actions$.pipe(
            ofType(CompanySetupActions.costLibraryImportCompleted)
          )),
          catchError(_ => of(CompanySetupActions.costLibraryImportCompleted()))
        );
      })
    )
  );

  // Poll for Units import status
  pollImportStatusUnits$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CompanySetupActions.pollImportStatusUnits),
      switchMap(() => {
        const pollInterval = 12000;
        console.log('Polling for Units import status every 12 seconds');
        return timer(0, pollInterval).pipe(
          switchMap(() => this.companySetupService.importUnitsCompanyDataAndCheckStatus()),
          // Continue until status is "Completed"
          filter(status => status === 'Completed' || status === 'In progress'),
          // Map to appropriate actions
          map(status => {
            if (status === 'Completed') {
              console.log('Units import completed');
              return CompanySetupActions.unitsImportCompleted();
            }
            console.log('Current status for Cost Library import:', status);
            return CompanySetupActions.pollImportStatus(); // Continue polling
          }),
          // Complete the observable once "Completed" is received
          takeUntil(this.actions$.pipe(
            ofType(CompanySetupActions.unitsImportCompleted)
          )),
          catchError(_ => of(CompanySetupActions.unitsImportCompleted()))
        );
      })
    )
  );

  // Effect to handle timeout for import status polling after 120 seconds
  // Separated effect in order to comply with the ngrx pattern
  timeoutImport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CompanySetupActions.pollImportStatusCostLibrary, 
        CompanySetupActions.pollImportStatusUnits
      ),
      switchMap(() => {
        const maxDuration = 120000;
        return timer(maxDuration).pipe(map(() => CompanySetupActions.importCompleted()));
      }),
      takeUntil(this.actions$.pipe(ofType(CompanySetupActions.importCompleted)))
    )
  );
}

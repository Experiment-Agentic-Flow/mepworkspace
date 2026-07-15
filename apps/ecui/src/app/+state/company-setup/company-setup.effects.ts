import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { forkJoin, of, timer } from 'rxjs';
import { catchError, map, switchMap, takeUntil } from 'rxjs/operators';
import * as CompanySetupActions from './company-setup.actions';
import { LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { CompanySetupService } from '../../services/company-setup/company-setup.service';
import { ImportStatus } from '../../models/import-status.enum';
import { Logger } from '@hcworkspace/shared/utilities/logger';

@Injectable()
export class CompanySetupEffects {
  constructor(
    private actions$: Actions,
    private companySetupService: CompanySetupService,
    private logger: Logger
  ) {}

  // Effect that triggers the import when a new customer is selected
  startImportOnLoadLicenseSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      map(() => {
        return CompanySetupActions.importInProgress();
      }),
    )
  );

  // Start the import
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
            const actions = [];

            // If both imports are completed
            if (costLibrary === ImportStatus.COMPLETED && units === ImportStatus.COMPLETED) {
              actions.push(CompanySetupActions.importCompleted());
              return actions;
            }

            // Check cost library status
            if (costLibrary === ImportStatus.COMPLETED) {
              actions.push(CompanySetupActions.costLibraryImportCompleted());
            } else {
              actions.push(CompanySetupActions.pollCostLibraryStatus());
            }

            // Check units status
            if (units === ImportStatus.COMPLETED) {
              actions.push(CompanySetupActions.unitsImportCompleted());
            } else {
              actions.push(CompanySetupActions.pollUnitsStatus());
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
          // Log the failure for telemetry but let the user proceed by treating the import as completed.
          catchError(error => {
            this.logger.error('Company setup import failed', error);
            return of(CompanySetupActions.importCompleted());
          })
        );
      })
    )
  );

  // Poll for Cost Library import status
  pollImportStatusCostLibrary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CompanySetupActions.pollCostLibraryStatus),
      switchMap(() => {
        const pollInterval = 12000;
        return timer(0, pollInterval).pipe(
          switchMap(() => this.companySetupService.importCostLibraryCompanyDataAndCheckStatus()),
          map(status => {
            if (status === ImportStatus.COMPLETED) {
              return CompanySetupActions.costLibraryImportCompleted();
            }
            return CompanySetupActions.pollImportStatus(); // Continue polling
          }),
          takeUntil(this.actions$.pipe(
            ofType(CompanySetupActions.costLibraryImportCompleted,
              CompanySetupActions.importCompleted
            )
          )),
          // Log the failure for telemetry but let the user proceed by treating the import as completed.
          catchError(error => {
            this.logger.error('Cost library import status polling failed', error);
            return of(CompanySetupActions.costLibraryImportCompleted());
          })
        );
      })
    )
  );

  // Poll for Units import status
  pollImportStatusUnits$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CompanySetupActions.pollUnitsStatus),
      switchMap(() => {
        const pollInterval = 12000;
        return timer(0, pollInterval).pipe(
          switchMap(() => this.companySetupService.importUnitsCompanyDataAndCheckStatus()),
          map(status => {
            if (status === ImportStatus.COMPLETED) {
              return CompanySetupActions.unitsImportCompleted();
            }
            return CompanySetupActions.pollImportStatus(); // Continue polling
          }),
          takeUntil(this.actions$.pipe(
            ofType(CompanySetupActions.unitsImportCompleted,
              CompanySetupActions.importCompleted
            )
          )),
          // Log the failure for telemetry but let the user proceed by treating the import as completed.
          catchError(error => {
            this.logger.error('Units import status polling failed', error);
            return of(CompanySetupActions.unitsImportCompleted());
          })
        );
      })
    )
  );

  // Effect to handle timeout for import status polling after 120 seconds
  // Separated effect in order to comply with the ngrx pattern
  timeoutImport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CompanySetupActions.pollCostLibraryStatus,
        CompanySetupActions.pollUnitsStatus
      ),
      switchMap(() => {
        const maxDuration = 120000;
        return timer(maxDuration).pipe(
          map(() => CompanySetupActions.importCompleted()),
          takeUntil(this.actions$.pipe(ofType(CompanySetupActions.importCompleted)))
        );
      })
    )
  );
}

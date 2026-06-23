import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CustomerActions, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, take, tap } from 'rxjs/operators';
import { LayoutMenuFacade } from './layout-menu.facade';

@Injectable()
export class FabuiDesignLoginLicenseOrchestrationEffects {
  private readonly actions$ = inject(Actions);
  private readonly router = inject(Router);
  private readonly layoutMenuFacade = inject(LayoutMenuFacade);

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  autoSelectCustomerRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomerActions.AutoSelectCustomer),
        switchMap(() =>
          this.actions$.pipe(
            ofType(LicenseActions.loadLicenseSuccess),
            take(1),
            tap(() => {
              this.layoutMenuFacade.setLayoutMenuVisibility(true);
            })
          )
        )
      ),
    { dispatch: false }
  );

  loadLicenseForSelectedCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      map(({ customer }) =>
        LicenseActions.loadLicense({
          customerId: customer.accountId,
          licenseType: customer.licenseType ?? LicenseType.EmsNamed,
        })
      )
    )
  );

  loginLicenseFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          CustomerActions.LoadCustomersToSelectFailure,
          CustomerActions.NoCustomerAvailable,
          LicenseActions.loadLicenseFailure
        ),
        tap((action) => {
          this.router.navigate(['apiError'], {
            queryParams: this.buildApiErrorQueryParams(action),
          });
        })
      ),
    { dispatch: false }
  );

  private buildApiErrorQueryParams(action: {
    type: string;
    error?: unknown;
  }): Record<string, string> {
    if (action.type === CustomerActions.LoadCustomersToSelectFailure.type) {
      return this.toApiErrorQueryParams('customers', action.error);
    }

    if (action.type === CustomerActions.NoCustomerAvailable.type) {
      return { source: 'no-customer' };
    }

    if (action.type === LicenseActions.loadLicenseFailure.type) {
      return this.toApiErrorQueryParams('license', action.error);
    }

    return { source: 'unknown' };
  }

  private toApiErrorQueryParams(source: string, error?: unknown): Record<string, string> {
    const queryParams: Record<string, string> = { source };

    if (error instanceof HttpErrorResponse) {
      if (error.status) {
        queryParams['status'] = String(error.status);
      }

      const errorMessage = this.resolveHttpErrorMessage(error);
      if (errorMessage) {
        queryParams['errorMessage'] = errorMessage;
      }
    } else if (error instanceof Error && error.message) {
      queryParams['errorMessage'] = error.message.slice(0, 500);
    }

    return queryParams;
  }

  private resolveHttpErrorMessage(error: HttpErrorResponse): string | undefined {
    if (typeof error.error === 'string') {
      const trimmed = error.error.trim();
      return trimmed ? trimmed.slice(0, 500) : undefined;
    }

    if (error.error && typeof error.error === 'object') {
      const payload = error.error as { message?: string };
      if (payload.message) {
        return String(payload.message).slice(0, 500);
      }
    }

    if (error.message) {
      return error.message.slice(0, 500);
    }

    return undefined;
  }
}

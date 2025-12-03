import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TermsOfServiceCommands, TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { TermsService } from '../services/terms.service';
import * as TermsActions from './terms-of-service.actions';

@Injectable()
export class TermsOfServiceEffects {
  constructor(
    private actions$: Actions<TermsActions.TermsActionsUnion>,
    private router: Router,
    private termsService: TermsService,
    private toastService: ToastService
  ) {}

  loadTermsOfService$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.getTermsOfService),
      switchMap((action) =>
        this.termsService.getTermsOfService(action.sku, action.getByTag).pipe(
          map((result) => {
            return TermsActions.loadTermsSuccess(result);
          }),
          catchError((error) => {
            return of(TermsActions.termsError({ message: 'Failed to load terms', error }));
          })
        )
      )
    )
  );

  termsError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TermsActions.termsError),
        tap((error) => {
          console.error(error);
          this.toastService.error(`${error.payload.message}`);
          this.router.navigate(['apiError']);
        })
      ),
    { dispatch: false }
  );

  acceptTermsOfService$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.acceptTermsOfService),
      switchMap((action) =>
        this.termsService.acceptTermsOfService(action.payload).pipe(
          map(() => {
            return TermsOfServiceEvents.acceptedTermsSuccess();
          }),
          catchError((error) => {
            return of(TermsActions.termsError({ message: 'Failed to accept terms of service', error }));
          })
        )
      )
    )
  );

  acceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsOfServiceCommands.getAcceptanceTermsStatus),
      switchMap((action) =>
        this.termsService.getAcceptanceTermsStatus(action.sku, action.getByTag).pipe(
          map((result) => {
            if (result) {
              return TermsOfServiceEvents.userHasAcceptedTerms();
            }
            return TermsOfServiceEvents.userNeedsToAcceptTerms();
          }),
          catchError((error) => {
            return of(TermsActions.termsError({ message: 'Failed to load accepted terms status', error }));
          })
        )
      )
    )
  );
}

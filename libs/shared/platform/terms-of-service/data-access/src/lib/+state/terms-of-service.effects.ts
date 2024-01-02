import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as TermsActions from './terms-of-service.actions';
import { TermsService } from '../services/terms.service';
import { map, switchMap, catchError, tap } from 'rxjs/operators';
import { forkJoin, of } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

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
      switchMap(action =>
        this.termsService.getTermsOfService(action.sku, action.getByTag).pipe(
          map(result => {
            return TermsActions.loadTermsSuccess(result);
          }),
          catchError(error => {
            return of(TermsActions.termsError({ message: 'Failed to load terms', error }))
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
          this.router.navigate(['apiError']);})
      ),
    { dispatch: false }
  );

  acceptTermsOfService$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.acceptTermsOfService),
      switchMap(action => {
        const observables = [
          this.termsService.acceptTermsOfService(action.payload),
          this.termsService.initializeCustomerId()
        ];
        return forkJoin(observables).pipe(
          map(() => {
            return TermsActions.acceptedTermsSuccess();
          }),
          catchError(error => {
            return of(TermsActions.termsError({message: 'Failed to accept terms of service', error}))
          })
        )
      })
    )
  );

  acceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.getAcceptanceTermsStatus),
      switchMap(action =>
        this.termsService.getAcceptanceTermsStatus(action.sku, action.getByTag).pipe(
          map((result) => {
            if (result) {
              return TermsActions.userHasAcceptedTerms();
            }
            return TermsActions.userNeedsToAcceptTerms();
          }),
          catchError(error => {
            return of(TermsActions.termsError({ message: 'Failed to load accepted terms status', error }))
          })
        )
      )
    )
  );
}

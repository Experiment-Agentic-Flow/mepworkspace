import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as TermsActions from './terms-of-service.actions';
import { TermsService } from '../services/terms.service';
import { map, switchMap, catchError, tap } from 'rxjs/operators';
import { of } from 'rxjs';
import { Router } from '@angular/router';

@Injectable()
export class TermsOfServiceEffects {
  constructor(
    private actions$: Actions<TermsActions.TermsActionsUnion>,
    private router: Router,
    private termsService: TermsService
  ) {}

  loadTermsOfService$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.getTermsOfServiceUrl.type),
      switchMap(action =>
        this.termsService.getTermsOfService(action.sku).pipe(
          map(result => {
            return TermsActions.loadTermsSuccess(result);
          }),
          catchError(error => of(TermsActions.termsError({ message: 'Failed to load terms', error })))
        )
      )
    )
  );

  termsError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TermsActions.termsError),
        tap(() => this.router.navigate(['apiError']))
      ),
    { dispatch: false }
  );
}

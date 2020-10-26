import { combineLatest } from 'rxjs';
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { throwError, merge, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { filter, switchMapTo, switchMap, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { TermsOfServiceFacade, loadTermsSuccess, termsError } from '@hcworkspace/shared/terms-of-service/data-access';

@Injectable({ providedIn: 'root' })
export class TermsOfServiceResolverService implements Resolve<boolean> {
  constructor(private termsOfServiceFacade: TermsOfServiceFacade, private actions$: Actions) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    combineLatest([this.termsOfServiceFacade.sku$, this.termsOfServiceFacade.featureTerms$])
      .pipe(
        filter(([sku, showTerms]) => sku != null && showTerms),
        take(1)
      )
      .subscribe(([sku]) => {
        this.termsOfServiceFacade.getTermsOfService(sku);
      });

    const success$ = this.actions$.pipe(
      ofType(loadTermsSuccess),
      switchMapTo(this.termsOfServiceFacade.isTermsLoaded$),
      filter(loaded => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(termsError),
      switchMap(error => throwError(error))
    );

    const showTerms$ = this.termsOfServiceFacade.featureTerms$.pipe(filter(showTerms => !showTerms));

    return merge(showTerms$, success$, error$).pipe(take(1));
  }
}

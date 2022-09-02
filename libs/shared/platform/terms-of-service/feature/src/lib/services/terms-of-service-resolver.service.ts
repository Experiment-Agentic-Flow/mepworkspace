import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { throwError, merge, of } from 'rxjs';
import { Injectable } from '@angular/core';
import { filter, switchMapTo, switchMap, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { TermsOfServiceFacade, loadTermsSuccess, termsError } from '@hcworkspace/shared/platform/terms-of-service/data-access';

@Injectable({ providedIn: 'root' })
export class TermsOfServiceResolverService implements Resolve<boolean> {
  constructor(private termsOfServiceFacade: TermsOfServiceFacade, private actions$: Actions) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    //if the application still uses the sku to get the terms of service, set a getTermsByCommonTag property to false on the route
    const getTermsByTag = <boolean>route.data?.getTermsByCommonTag ?? true;
    this.termsOfServiceFacade.sku$
      .pipe(
        filter(sku => sku != null),
        take(1)
      )
      .subscribe((sku) => {
        this.termsOfServiceFacade.getTermsOfService(sku, getTermsByTag);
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

    return merge(success$, error$).pipe(take(1));
  }
}

import { inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import {
  loadTermsSuccess,
  termsError,
  TermsOfServiceFacade,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, throwError } from 'rxjs';
import { filter, switchMap, take } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TermsOfServiceResolverService {
  private customerApi = inject(CustomerApi);

  constructor(
    private termsOfServiceFacade: TermsOfServiceFacade,
    private actions$: Actions
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    //if the application still uses the sku to get the terms of service, set a getTermsByCommonTag property to false on the route
    const getTermsByTag = <boolean>route.data?.getTermsByCommonTag ?? true;
    this.customerApi.sku$
      .pipe(
        filter((sku) => sku != null),
        take(1)
      )
      .subscribe((sku) => {
        this.termsOfServiceFacade.getTermsOfService(sku, getTermsByTag);
      });

    const success$ = this.actions$.pipe(
      ofType(loadTermsSuccess),
      switchMap(() => this.termsOfServiceFacade.isTermsLoaded$),
      filter((loaded) => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(termsError),
      switchMap((error) => throwError(() => error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}

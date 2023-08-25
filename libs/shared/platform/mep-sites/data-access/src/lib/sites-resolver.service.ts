import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { merge, Observable, throwError } from 'rxjs';
import { SitesFacade } from './+state/sites.facade';
import { Actions, ofType } from '@ngrx/effects';
import { filter, switchMap, take } from 'rxjs/operators';
import { SitesActionTypes } from './+state/sites.actions';

@Injectable()
export class SitesResolverService  {
  constructor(private sitesFacade: SitesFacade, private actions$: Actions) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    this.sitesFacade.loadSites();

    const success$ = this.sitesFacade.loadedSitesStatus$.pipe(
      filter((loaded) => loaded),
      take(1)
    );

    const error$ = this.actions$.pipe(
      ofType(SitesActionTypes.LoadSitesFailure),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}

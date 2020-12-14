import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import {
  loadSitesFailure,
  loadSitesSuccess,
  saveSite,
  saveSiteFailure,
  saveSiteSuccess,
  SitesActionTypes
} from './sites.actions';
import { switchMap, map, catchError, withLatestFrom, exhaustMap, tap } from 'rxjs/operators';
import { SitesFacade } from './sites.facade';
import { SitesService } from '../sites.service';
import { Site } from '../models/site';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';

@Injectable()
export class SitesEffects {
  constructor(
    private actions$: Actions,
    private sitesFacade: SitesFacade,
    private sitesService: SitesService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private router: Router
  ) {}

  loadSites$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SitesActionTypes.LoadSites),
      withLatestFrom(this.sitesFacade.loadedSitesStatus$, this.sitesFacade.sites$),
      switchMap(([_, loadedSitesStatus, sites]) =>
        loadedSitesStatus
          ? of(loadSitesSuccess({ payload: sites }))
          : this.sitesService.getSites().pipe(
              map((sites: Site[]) => loadSitesSuccess({ payload: sites })),
              catchError(() => {
                this.toastService.error(this.translocoService.translate('sites.failedLoadSites'));
                return of(loadSitesFailure());
              })
            )
      )
    )
  );

  saveSite$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveSite),
      exhaustMap(action => {
        return this.sitesService.saveSite(action.payload).pipe(
          map((savedSite: Site) => saveSiteSuccess({ payload: savedSite })),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('sites.failedSaveSite'));
            return of(saveSiteFailure());
          })
        );
      })
    )
  );
  operationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(saveSiteSuccess),
        tap(() => {
          if (this.router.url.startsWith('/sites/details')) {
            this.router.navigate(['/sites']);
          }
        })
      ),
    { dispatch: false }
  );
}

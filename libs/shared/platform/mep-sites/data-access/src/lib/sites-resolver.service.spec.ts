import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { SitesFacade } from '..';

import { SitesResolverService } from './sites-resolver.service';
import * as SitesActions from './+state/sites.actions';

describe('SitesResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const sitesFacade: SitesFacade = <any>{
      loadSites() {},
      loadedSitesStatus$: new BehaviorSubject(false),
    };
    const storeStub = {
      dispatch() {},
    };
    TestBed.configureTestingModule({
      providers: [
        SitesResolverService,
        { provide: SitesFacade, useFactory: () => sitesFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const sitesResolverService = TestBed.inject(SitesResolverService);
    expect(sitesResolverService).toBeTruthy();
  });

  it('should call loadSites() if sites are not loaded', () => {
    const sitesResolverService = TestBed.inject(SitesResolverService);
    const sitesFacadeStub = TestBed.inject(SitesFacade);
    const sitesFacadeSpy = spyOn(sitesFacadeStub, 'loadSites').and.callFake(() => {});

    sitesResolverService.resolve(<any>{}, <any>{});

    expect(sitesFacadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should provide true on load sites successful', () => {
    const sitesResolverService = TestBed.inject(SitesResolverService);
    const sitesFacadeStub = TestBed.inject(SitesFacade);
    let hasLoaded = false;
    sitesResolverService.resolve(<any>{}, <any>{}).subscribe(() => (hasLoaded = true));

    actions$.next(SitesActions.loadSitesSuccess({ payload: [] }));
    (sitesFacadeStub.loadedSitesStatus$ as BehaviorSubject<boolean>).next(true);

    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on load sites failure', () => {
    const sitesResolverService: SitesResolverService = TestBed.inject(SitesResolverService);
    let hasError = false;
    sitesResolverService.resolve(<any>{}, <any>{}).subscribe(
      () => {},
      () => (hasError = true)
    );

    actions$.next(SitesActions.loadSitesFailure());

    expect(hasError).toEqual(true);
  });
});

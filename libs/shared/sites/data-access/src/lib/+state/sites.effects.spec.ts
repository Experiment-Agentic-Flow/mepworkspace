import { inject, TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { Site } from '@hcworkspace/data-models/contract-management-models';
import { SitesFacade } from './sites.facade';
import { SitesService } from '../sites.service';
import * as SitesActions from './sites.actions';
import { hot, cold } from 'jasmine-marbles';
import { RouterTestingModule } from '@angular/router/testing';
import { SitesEffects } from './sites.effects';
import { Router } from '@angular/router';
import { HttpResponse } from '@angular/common/http';

describe('SitesEffects', () => {
  let actions$: Observable<any>;
  let effects: SitesEffects;
  let sitesService: jasmine.SpyObj<SitesService>;

  const toastServiceStub = <any>{
    error(message: string) {}
  };

  const sitesFacadeStub = <any>{
    get sites$() {
      return of([]);
    },
    get loadedSitesStatus$() {
      return of(false);
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
      providers: [
        SitesEffects,
        { provide: ToastService, useFactory: () => toastServiceStub },
        provideMockActions(() => actions$),
        {
          provide: SitesService,
          useValue: {
            getSites: jasmine.createSpy(),
            saveSite: jasmine.createSpy(),
            deleteSite: jasmine.createSpy()
          }
        },
        { provide: SitesFacade, useFactory: () => sitesFacadeStub }
      ]
    });
  });

  it('should be created', inject([SitesEffects], (effects: SitesEffects) => {
    expect(effects).toBeTruthy();
  }));

  describe('loadSites$', () => {
    it('should dispatch an action which contains a list of sites as payload when the service returns an observable of sites', () => {
      effects = TestBed.inject(SitesEffects);
      const sitesService = TestBed.inject(SitesService) as jasmine.SpyObj<SitesService>;
      const sites: Site[] = [
        {
          id: '1232',
          name: 'site name',
          addressLine1: 'address 1',
          addressLine2: 'address 2',
          city: 'City example',
          country: 'Country example',
          postalCode: '2321',
          stateProvince: 'my region'
        }
      ];

      const action = SitesActions.loadSites();
      const outcome = SitesActions.loadSitesSuccess({ payload: sites });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: sites });
      sitesService.getSites.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.loadSites$).toBeObservable(expected);
    });

    it('should dispatch an action which contains a list of sites as payload when the store has sites loaded', () => {
      const sites: Site[] = [
        {
          id: '1232',
          name: 'site name',
          addressLine1: 'address 1',
          addressLine2: 'address 2',
          city: 'City example',
          country: 'Country example',
          postalCode: '2321',
          stateProvince: 'my region'
        }
      ];

      const action = SitesActions.loadSites();
      const outcome = SitesActions.loadSitesSuccess({ payload: sites });

      const sitesFacade = TestBed.inject(SitesFacade);
      spyOnProperty(sitesFacade, 'sites$').and.returnValue(hot('-a', { a: sites }));
      spyOnProperty(sitesFacade, 'loadedSitesStatus$').and.returnValue(hot('-a', { a: true }));

      effects = TestBed.inject(SitesEffects);
      const sitesService = TestBed.inject(SitesService) as jasmine.SpyObj<SitesService>;
      actions$ = hot('--a', { a: action });
      const expected = cold('--b', { b: outcome });

      expect(effects.loadSites$).toBeObservable(expected);
      expect(sitesService.getSites).not.toHaveBeenCalled();
    });

    it('should dispatch a load sites failure action when the service returns an error and notify the user', () => {
      effects = TestBed.inject(SitesEffects);
      const sitesService = TestBed.inject(SitesService) as jasmine.SpyObj<SitesService>;
      const error = 'Network communication error';
      const action = SitesActions.loadSites();
      const outcome = SitesActions.loadSitesFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      sitesService.getSites.and.returnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.loadSites$).toBeObservable(expected);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveSite$', () => {
    it('should dispatch a save site success action when service returns observable of site', () => {
      effects = TestBed.inject(SitesEffects);
      const sitesService = TestBed.inject(SitesService) as jasmine.SpyObj<SitesService>;
      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };
      const action = SitesActions.saveSite({ payload: site });
      const outcome = SitesActions.saveSiteSuccess({ payload: site });
      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: site });
      const expected = cold('--b', { b: outcome });

      sitesService.saveSite.and.returnValue(response);

      expect(effects.saveSite$).toBeObservable(expected);
    });
    it('should dispatch a save site failure action when service returns an error and should notify the user', () => {
      effects = TestBed.inject(SitesEffects);
      const sitesService = TestBed.inject(SitesService) as jasmine.SpyObj<SitesService>;
      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };
      const error = 'Network communication error';
      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');
      const action = SitesActions.saveSite({ payload: site });
      const outcome = SitesActions.saveSiteFailure();
      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      const expected = cold('--b', { b: outcome });

      sitesService.saveSite.and.returnValue(response);

      expect(effects.saveSite$).toBeObservable(expected);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('operationSuccess$', () => {
    it('should redirect to sites overview after SaveSiteSuccess dispatched', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      spyOnProperty(router, 'url', 'get').and.returnValue('/sites/details');
      effects = TestBed.inject(SitesEffects);
      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };
      const action = SitesActions.saveSiteSuccess({ payload: site });

      actions$ = hot('-a', { a: action });

      expect(effects.operationSuccess$).toBeObservable(actions$);
      expect(router.navigate).toHaveBeenCalledWith(['/sites']);
    });
  });

  describe('saveSite$', () => {
    it('should dispatch a save site success action when service returns observable of site', () => {
      effects = TestBed.inject(SitesEffects);
      const sitesService = TestBed.inject(SitesService) as jasmine.SpyObj<SitesService>;
      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };
      const action = SitesActions.saveSite({ payload: site });
      const outcome = SitesActions.saveSiteSuccess({ payload: site });
      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: site });
      const expected = cold('--b', { b: outcome });

      sitesService.saveSite.and.returnValue(response);

      expect(effects.saveSite$).toBeObservable(expected);
    });
    it('should dispatch a save site failure action when service returns an error and should notify the user', () => {
      effects = TestBed.inject(SitesEffects);
      const sitesService = TestBed.inject(SitesService) as jasmine.SpyObj<SitesService>;
      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };
      const error = 'Network communication error';
      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');
      const action = SitesActions.saveSite({ payload: site });
      const outcome = SitesActions.saveSiteFailure();
      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      const expected = cold('--b', { b: outcome });


      sitesService.saveSite.and.returnValue(response);

      expect(effects.saveSite$).toBeObservable(expected);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteSite$',()=>{
    it('should dispatch a delete site success action when service returns a no content response', () => {
      effects = TestBed.inject(SitesEffects);
      sitesService = TestBed.inject(SitesService) as jasmine.SpyObj<SitesService>;
      const siteId = "id";
      const action = SitesActions.deleteSite({ payload: siteId });
      const outcome = SitesActions.deleteSiteSuccess({ payload: siteId });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', new HttpResponse({ status: 204, statusText: 'No Content' }));
      sitesService.deleteSite.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.deleteSite$).toBeObservable(expected);
    });

    it('should dispatch a delete site failure action when service returns an error and notify the user', () => {
      effects = TestBed.inject(SitesEffects);
      sitesService = TestBed.inject(SitesService) as jasmine.SpyObj<SitesService>;
      const error = 'Not Found';
      const action = SitesActions.deleteSite({ payload: 'id' });
      const outcome = SitesActions.deleteSiteFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      sitesService.deleteSite.and.returnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.deleteSite$).toBeObservable(expected);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  })

  describe('operationSuccess$', () => {
    it('should redirect to sites overview after SaveSiteSuccess dispatched', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      spyOnProperty(router, 'url', 'get').and.returnValue('/sites/details');
      effects = TestBed.inject(SitesEffects);
      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };
      const action = SitesActions.saveSiteSuccess({ payload: site });

      actions$ = hot('-a', { a: action });

      expect(effects.operationSuccess$).toBeObservable(actions$);
      expect(router.navigate).toHaveBeenCalledWith(['/sites']);
    });

    it('should redirect to sites overview after DeleteSiteSuccess dispatched', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      spyOnProperty(router, 'url', 'get').and.returnValue('/sites/details');

      effects = TestBed.inject(SitesEffects);

      const site: Site = {
        id: '1232',
        name: 'site name',
        addressLine1: 'address 1',
        addressLine2: 'address 2',
        city: 'City example',
        country: 'Country example',
        postalCode: '2321',
        stateProvince: 'my region'
      };

      const action = SitesActions.deleteSiteSuccess({ payload: site.id });

      actions$ = hot('-a', { a: action });

      expect(effects.operationSuccess$).toBeObservable(actions$);
      expect(router.navigate).toHaveBeenCalledWith(['/sites']);
    });
  });
});

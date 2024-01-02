import { TestBed, inject } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { TermsService } from '../services/terms.service';
import * as TermsActions from './terms-of-service.actions';
import { cold, hot } from 'jasmine-marbles';
import { TermsOfServiceEffects } from './terms-of-service.effects';
import { Terms } from '../models/terms.model';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { TermsConfig } from '../config/termsConfig';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Component } from '@angular/core';
import { AcceptedTerms } from '../models/accepted-terms.model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Component({ template: '' })
class FakeComponent {}

describe('TermsOfServiceEffects', () => {
  let actions$;

  beforeEach(() => {
    const termsService: TermsService = <any>{
      getTermsOfService() {},
      acceptTermsOfService() {},
      initializeCustomerId() {},
      getAcceptanceTermsStatus() {},
    };
    const routes: Routes = [{ path: 'apiError', component: FakeComponent }];
    const toastService: ToastService = <any>{
      error() {},
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), RouterTestingModule.withRoutes(routes)],
      providers: [
        TermsOfServiceEffects,
        { provide: TermsConfig, useValue: {} },
        { provide: TermsService, useFactory: () => termsService },
        { provide: ToastService, useFactory: () => toastService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([TermsOfServiceEffects], (termsEffects: TermsOfServiceEffects) => {
    expect(termsEffects).toBeTruthy();
  }));

  describe('loadTermsOfService$', () => {
    it('should return loadTermsSuccess action when it founds terms for specified sku', () => {
      const terms: Terms = <any>{
        downloadUrl: 'downloadUrl',
        id: 'id',
        language: 'language',
        majorVersion: 0,
        minorVersion: 0,
        productSku: 'sku',
      };
      actions$ = hot('a', { a: TermsActions.getTermsOfService('sku', true) });

      const termsService = TestBed.inject(TermsService);
      spyOn(termsService, 'getTermsOfService').and.returnValue(of(terms));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      expect(termsEffects.loadTermsOfService$).toBeObservable(hot('a', { a: TermsActions.loadTermsSuccess(terms) }));
    });

    it('should emit termsError when an error occurs', () => {
      actions$ = hot('a', { a: TermsActions.getTermsOfService('sku', true) });

      const termsService = TestBed.inject(TermsService);
      spyOn(termsService, 'getTermsOfService').and.returnValue(cold('#', {}, 'error!'));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      const error = { message: 'Failed to load terms', error: 'error!' };

      expect(termsEffects.loadTermsOfService$).toBeObservable(
        hot('(a)', {
          a: TermsActions.termsError(error),
        })
      );
    });
  });

  describe('termsError$', () => {
    it('should redirect to /apiError and show toast error when termsError action is dispatched', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const payloadError = { message: 'error message', error: { message: 'error-stack' } };
      actions$ = hot('a', { a: TermsActions.termsError(payloadError) });

      const subject = TestBed.inject(TermsOfServiceEffects);
      expect(subject.termsError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      expect(toastSpy).toHaveBeenCalledWith(`${payloadError.message}`);
    });
  });

  describe('acceptTermsOfService$', () => {
    it('should return acceptedTermsSuccess action when the accepted terms of service are successfully written', () => {
      const acceptedTerms: AcceptedTerms = <any>{
        termsId: 'id',
        majorVersion: 0,
        productSku: 'sku',
      };
      actions$ = hot('a', { a: TermsActions.acceptTermsOfService(acceptedTerms) });

      const termsService = TestBed.inject(TermsService);
      spyOn(termsService, 'acceptTermsOfService').and.returnValue(of(true));
      spyOn(termsService, 'initializeCustomerId').and.returnValue(of(true));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      expect(termsEffects.acceptTermsOfService$).toBeObservable(hot('a', { a: TermsActions.acceptedTermsSuccess() }));
    });

    it('should emit termsError when an error occurs', () => {
      actions$ = hot('a', { a: TermsActions.acceptTermsOfService(<any>{}) });

      const termsService = TestBed.inject(TermsService);
      spyOn(termsService, 'acceptTermsOfService').and.returnValue(cold('#', {}, 'error!'));
      spyOn(termsService, 'initializeCustomerId').and.returnValue(of(true));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      const error = { message: 'Failed to accept terms of service', error: 'error!' };

      expect(termsEffects.acceptTermsOfService$).toBeObservable(
        hot('(a)', {
          a: TermsActions.termsError(error),
        })
      );
    });
  });

  describe('acceptanceTermsStatus$', () => {
    it('should return userHasAcceptedTerms action when the latest terms are already accepted', () => {
      actions$ = hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku', true) });

      const termsService = TestBed.inject(TermsService);
      spyOn(termsService, 'getAcceptanceTermsStatus').and.returnValue(of(true));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      expect(termsEffects.acceptanceTermsStatus$).toBeObservable(hot('a', { a: TermsActions.userHasAcceptedTerms() }));
    });

    it('should return userNeedsToAcceptTerms action when the latest terms are not accepted', () => {
      actions$ = hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku', true) });

      const termsService = TestBed.inject(TermsService);
      spyOn(termsService, 'getAcceptanceTermsStatus').and.returnValue(of(false));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      expect(termsEffects.acceptanceTermsStatus$).toBeObservable(
        hot('a', { a: TermsActions.userNeedsToAcceptTerms() })
      );
    });

    it('should emit termsError when an error occurs', () => {
      actions$ = hot('a', { a: TermsActions.getAcceptanceTermsStatus(<any>{}, true) });

      const termsService = TestBed.inject(TermsService);
      spyOn(termsService, 'getAcceptanceTermsStatus').and.returnValue(cold('#', {}, 'error!'));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      const error = { message: 'Failed to load accepted terms status', error: 'error!' };

      expect(termsEffects.acceptanceTermsStatus$).toBeObservable(
        hot('(a)', {
          a: TermsActions.termsError(error),
        })
      );
    });
  });
});

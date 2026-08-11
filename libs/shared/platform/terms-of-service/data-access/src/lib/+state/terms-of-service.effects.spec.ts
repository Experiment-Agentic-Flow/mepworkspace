import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed, inject } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TermsOfServiceCommands, TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { cold, hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { AcceptedTerms } from '../models/accepted-terms.model';
import { Terms } from '../models/terms.model';
import { TermsService } from '../services/terms.service';
import * as TermsActions from './terms-of-service.actions';
import { TermsOfServiceEffects } from './terms-of-service.effects';

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class FakeComponent {}

describe('TermsOfServiceEffects', () => {
  let actions$;

  beforeEach(() => {
    const termsService: TermsService = <any>{
      getTermsOfService() {},
      acceptTermsOfService() {},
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
      jest.spyOn(termsService, 'getTermsOfService').mockReturnValue(of(terms));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      expect(termsEffects.loadTermsOfService$).toBeObservable(hot('a', { a: TermsActions.loadTermsSuccess(terms) }));
    });

    it('should emit termsError when an error occurs', () => {
      actions$ = hot('a', { a: TermsActions.getTermsOfService('sku', true) });

      const termsService = TestBed.inject(TermsService);
      jest.spyOn(termsService, 'getTermsOfService').mockReturnValue(cold('#', {}, 'error!'));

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
      const routerSpy = jest.spyOn(router, 'navigate');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const payloadError = { message: 'error message', error: { message: 'error-stack' } };
      actions$ = hot('a', { a: TermsActions.termsError(payloadError) });

      const subject = TestBed.inject(TermsOfServiceEffects);
      expect(subject.termsError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      expect(toastSpy).toHaveBeenCalledWith(`${payloadError.message}`);
    });
  });

  describe('acceptTermsOfService$', () => {
    it('should return acceptedTermsSuccess event when the accepted terms of service are successfully written', () => {
      const acceptedTerms: AcceptedTerms = <any>{
        termsId: 'id',
        majorVersion: 0,
        productSku: 'sku',
      };
      actions$ = hot('a', { a: TermsActions.acceptTermsOfService(acceptedTerms) });

      const termsService = TestBed.inject(TermsService);
      jest.spyOn(termsService, 'acceptTermsOfService').mockReturnValue(of(true));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      expect(termsEffects.acceptTermsOfService$).toBeObservable(
        hot('a', { a: TermsOfServiceEvents.acceptedTermsSuccess() })
      );
    });

    it('should emit termsError when an error occurs', () => {
      actions$ = hot('a', { a: TermsActions.acceptTermsOfService(<any>{}) });

      const termsService = TestBed.inject(TermsService);
      jest.spyOn(termsService, 'acceptTermsOfService').mockReturnValue(cold('#', {}, 'error!'));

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
    it('should return userHasAcceptedTerms event when the latest terms are already accepted', () => {
      actions$ = hot('a', { a: TermsOfServiceCommands.getAcceptanceTermsStatus('sku', true) });

      const termsService = TestBed.inject(TermsService);
      jest.spyOn(termsService, 'getAcceptanceTermsStatus').mockReturnValue(of(true));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      expect(termsEffects.acceptanceTermsStatus$).toBeObservable(
        hot('a', { a: TermsOfServiceEvents.userHasAcceptedTerms() })
      );
    });

    it('should return userNeedsToAcceptTerms event when the latest terms are not accepted', () => {
      actions$ = hot('a', { a: TermsOfServiceCommands.getAcceptanceTermsStatus('sku', true) });

      const termsService = TestBed.inject(TermsService);
      jest.spyOn(termsService, 'getAcceptanceTermsStatus').mockReturnValue(of(false));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      expect(termsEffects.acceptanceTermsStatus$).toBeObservable(
        hot('a', { a: TermsOfServiceEvents.userNeedsToAcceptTerms() })
      );
    });

    it('should emit termsError when an error occurs', () => {
      actions$ = hot('a', { a: TermsOfServiceCommands.getAcceptanceTermsStatus(<any>{}, true) });

      const termsService = TestBed.inject(TermsService);
      jest.spyOn(termsService, 'getAcceptanceTermsStatus').mockReturnValue(cold('#', {}, 'error!'));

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

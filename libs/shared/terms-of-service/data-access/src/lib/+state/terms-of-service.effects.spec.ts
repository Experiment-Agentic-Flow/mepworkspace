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

@Component({ template: '' })
class FakeComponent {}

describe('TermsOfServiceEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const termsService: TermsService = <any>{
      getTermsOfService() {}
    };
    const routes: Routes = [{ path: 'apiError', component: FakeComponent }];
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), RouterTestingModule.withRoutes(routes)],
      providers: [
        TermsOfServiceEffects,
        { provide: TermsConfig, useValue: {} },
        { provide: TermsService, useFactory: () => termsService },
        provideMockActions(() => actions$)
      ]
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
        productSku: 'sku'
      };
      actions$ = hot('a', { a: TermsActions.getTermsOfServiceUrl('sku') });

      const termsService = TestBed.inject(TermsService);
      spyOn(termsService, 'getTermsOfService').and.returnValue(of(terms));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      expect(termsEffects.loadTermsOfService$).toBeObservable(hot('a', { a: TermsActions.loadTermsSuccess(terms) }));
    });

    it('should emit termsError when an error occurs', () => {
      actions$ = hot('a', { a: TermsActions.getTermsOfServiceUrl('sku') });

      const termsService = TestBed.inject(TermsService);
      spyOn(termsService, 'getTermsOfService').and.returnValue(cold('#', {}, 'error!'));

      const termsEffects = TestBed.inject(TermsOfServiceEffects);

      const error = { message: 'Failed to load terms', error: 'error!' };

      expect(termsEffects.loadTermsOfService$).toBeObservable(
        hot('(a)', {
          a: TermsActions.termsError(error)
        })
      );
    });
  });

  describe('termsError$', () => {
    it('should redirect to /apiError when termsError action is dispatched', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const payloadError = { message: 'error message', error: 'error-stack' };
      actions$ = hot('a', { a: TermsActions.termsError(payloadError) });

      const subject = TestBed.inject(TermsOfServiceEffects);
      expect(subject.termsError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });
  });
});

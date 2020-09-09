import { TestBed, inject } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { TermsService } from '../services/terms.service';
import * as TermsActions from './terms-of-service.actions';
import { cold, hot } from 'jasmine-marbles';
import { NxModule } from '@nrwl/angular';

import { TermsOfServiceEffects } from './terms-of-service.effects';
import { Terms } from '../models/terms.model';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { TermsConfig } from '../config/termsConfig';
import { Router } from '@angular/router';

describe('TermsOfServiceEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const termsService: TermsService = <any>{
      getTermsOfService() {}
    };
    const router: Router = <any>{
      navigate() {}
    };
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        TermsOfServiceEffects,
        { provide: TermsConfig, useValue: {} },
        { provide: Router, useFactory: () => router },
        { provide: TermsService, useFactory: () => termsService },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', inject([TermsOfServiceEffects], (termsEffects: TermsOfServiceEffects) => {
    expect(termsEffects).toBeTruthy();
  }));

  describe('loadTermsOfService$', () => {
    it('should return loadTermsSuccess action', () => {
      const terms: Terms = <any>{
        downloadUrl: 'downloadUrl',
        id: 'id',
        language: 'language',
        majorVersion: 0,
        minorVersion: 0,
        productSku: 'sku'
      };
      actions$ = hot('a', { a: TermsActions.getTermsOfServiceUrl('sku') });

      const termsService = TestBed.get(TermsService);
      spyOn(termsService, 'getTermsOfService').and.returnValue(of(terms));

      const termsEffects = TestBed.get(TermsOfServiceEffects);

      expect(termsEffects.loadTermsOfService$).toBeObservable(hot('a', { a: TermsActions.loadTermsSuccess(terms) }));
    });

    it('should emit termsError when an error occurs', () => {
      actions$ = hot('a', { a: TermsActions.getTermsOfServiceUrl('sku') });

      const termsService = TestBed.get(TermsService);
      spyOn(termsService, 'getTermsOfService').and.returnValue(cold('#', {}, 'error!'));

      const termsEffects = TestBed.get(TermsOfServiceEffects);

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
      const router = TestBed.get(Router);
      const routerSpy = spyOn(router, 'navigate');

      const payloadError = { message: 'error message', error: 'error-stack' };
      actions$ = hot('a', { a: TermsActions.termsError(payloadError) });

      const subject = TestBed.get(TermsOfServiceEffects);
      expect(subject.termsError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });
  });
});

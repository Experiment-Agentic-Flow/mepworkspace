import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { TypicalsService } from '../services/typicals.service';
import * as TypicalsActions from './typicals.actions';
import { TypicalsEffects } from './typicals.effects';
import { TypicalsFacade } from './typicals.facade';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('TypicalsEffects', () => {
  let actions$: Observable<any>;
  let effects: TypicalsEffects;

  const logsFacadeStub = <any>{
    saveLog() { },
  };

  const toasterServiceStub = <any>{
    error() { },
    success() { },
  };

  let typicalsServiceStub: TypicalsService = <any>{
    createTypical() { }
  };

  const typicalsFacade: TypicalsFacade = <any>{
    createTypical() {
      return of();
    },

    get typicalCreateSuccess$() {
      return EMPTY;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        TypicalsEffects,
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: ToastService, useFactory: () => toasterServiceStub },
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
        { provide: TypicalsService, useFactory: () => typicalsServiceStub },
        { provide: TypicalsFacade, useFactory: () => typicalsFacade },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(TypicalsEffects);
    expect(effects).toBeTruthy();
  });

  describe('createTypical$', () => {
    it('should call createTypical() method and dispatch typicalCreateSuccess action when service result is Ok', () => {
      const typicalsServiceStub = TestBed.inject(TypicalsService);

      const serviceSpy = spyOn(typicalsServiceStub, 'createTypical').and.returnValue(of(true));

      actions$ = hot('a', {
        a: TypicalsActions.createTypical({
          request: true,
        }),
      });

      const effects = TestBed.inject(TypicalsEffects);

      expect(effects.createTypical$).toBeObservable(
        hot('(a)', {
          a: TypicalsActions.typicalCreateSuccess({
            response: true,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch null when there is an error from TypicalsService', () => {
      actions$ = hot('a', {
        a: TypicalsActions.createTypical({
          request: true,
        }),
      });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to create customer Work Breakdown repository.';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const typicalsServiceStub = TestBed.inject(TypicalsService);

      spyOn(typicalsServiceStub, 'createTypical').and.returnValue(cold('#', {}, 'error'));

      const effects = TestBed.inject(TypicalsEffects);

      expect(effects.createTypical$).toBeObservable(
        hot('a', { a: null })
      );
    });
  });
});

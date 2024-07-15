import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { TypicalsService } from '../services/typicals.service';
import * as TypicalsActions from './typicals.actions';
import { TypicalsEffects } from './typicals.effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { cold, hot } from 'jasmine-marbles';

describe('TypicalsEffects', () => {
  let actions$: Observable<any>;
  let effects: TypicalsEffects;

  const logsFacadeStub = <any>{
    saveLog() { },
  };

  let typicalsServiceStub: TypicalsService = <any>{
    createTypical() { }
  };

  let toastServiceStub: MepToastService = <any>{
    success() { },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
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
        { provide: TypicalsService, useFactory: () => typicalsServiceStub },
        { provide: MepToastService, useValue: toastServiceStub },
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
      actions$ = of(TypicalsActions.createTypical);

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = spyOn(typicalsServiceStub, 'createTypical').and.returnValue(of(true));

      
      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.createTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.typicalCreateSuccess({ response: true }));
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

      const typicalsServiceStub = TestBed.inject(TypicalsService);

      spyOn(typicalsServiceStub, 'createTypical').and.returnValue(cold('#', {}, 'error'));

      const effects = TestBed.inject(TypicalsEffects);

      expect(effects.createTypical$).toBeObservable(
        hot('a', { a: null })
      );
    });
  });
});

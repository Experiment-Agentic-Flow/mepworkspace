import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { TypicalsService } from '../services/typicals.service';
import * as TypicalsActions from './typicals.actions';
import { TypicalsEffects } from './typicals.effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('TypicalsEffects', () => {
  let actions$: Observable<any>;
  let effects: TypicalsEffects;

  const logsFacadeStub = <any>{
    saveLog() {},
  };

  let typicalsServiceStub: TypicalsService = <any>{
    createTypical() {},
    checkIsExistingTypical() {},
  };

  let toastServiceStub: MepToastService = <any>{
    success() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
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
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'createTypical').mockReturnValue(of(true));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.createTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData[0]).toEqual(TypicalsActions.createTypicalSuccess({ response: true }));
    });

    it('should call createTypical() method and not dispatch any action when service result is not Ok', () => {
      actions$ = of(TypicalsActions.createTypical);

      const typicalsServiceStub = TestBed.inject(TypicalsService);
      const serviceSpy = jest.spyOn(typicalsServiceStub, 'createTypical').mockReturnValue(of(false));

      const effects = TestBed.inject(TypicalsEffects);

      const resultData: any = [];

      effects.createTypical$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(2);
      expect(resultData[0]).toEqual(undefined);
    });
  });

  it('should show success toast message on createTypicalSuccess action', () => {
    actions$ = of(TypicalsActions.createTypicalSuccess);

    const toastService = TestBed.inject(MepToastService);
    jest.spyOn(toastService, 'success');

    const resultData: any = [];
    effects.createTypicalSuccess$.subscribe((result) => resultData.push(result));

    expect(toastService.success).toHaveBeenCalled();
    expect(resultData[0]).not.toBeNull();
  });

  it('should call checkIsExistingTypical() method and dispatch isExistingTypical action', () => {
    actions$ = of(TypicalsActions.checkIsExistingTypical);

    const typicalsServiceStub = TestBed.inject(TypicalsService);
    const serviceSpy = jest.spyOn(typicalsServiceStub, 'checkIsExistingTypical').mockReturnValue(of(true));

    const effects = TestBed.inject(TypicalsEffects);

    const resultData: any = [];

    effects.checkIsExistingTypical$.subscribe((result) => resultData.push(result));

    expect(serviceSpy).toHaveBeenCalledTimes(1);
    expect(resultData[0]).toEqual(TypicalsActions.isExistingTypical({ typicalItemExists: true }));
  });
});

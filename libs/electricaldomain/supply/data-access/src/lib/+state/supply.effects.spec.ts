import { HttpClientModule } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import { SupplyDataAccessConfig } from '../config/supply.config';
import * as SupplyActions from './supply.actions';
import { SupplyEffects } from './supply.effects';
import { SupplyFacade } from './supply.facade';
import { SupplyEntity } from './supply.models';
import { SupplyService } from './supply.services';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

describe('SupplyEffects', () => {
  let actions$: Observable<Action>;
  let effects: SupplyEffects;
  let supplyService: jest.Mocked<SupplyService>;
  let applyService: jest.Mocked<ApplyStateService>;

  const supplyFacadeStub = {
    projectId$: of(''),
    supplyId$: of(''),
    supply$: of({}),
    fetchedSupply$: of({id: 'supplyId'}),
    fetchedNominalThreePhaseVoltageOptions$: of({
      minValue: 0,
      minValueInclusive: true,
      maxValue: 100,
      maxValueInclusive: true,
      available: true,
      notAvailableReason: '',
      selectAlternativeStep: 0,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    }),
    fetchedNominalSinglePhaseVoltageOptions$: of({
      minValue: 0,
      minValueInclusive: true,
      maxValue: 100,
      maxValueInclusive: true,
      available: true,
      notAvailableReason: '',
      selectAlternativeStep: 0,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    }),
    phaseFaultLevelsOptions$: of({
      faultCurrent: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 3
      },
      powerFactor: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 1,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 2
      },
      ze: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 3
      },
      re: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 3
      },
      xe: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 3
      }
    }),
    earthFaultLevelsOptions$: of({
      faultCurrent: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 3
      },
      powerFactor: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 1,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 3
      },
      ze: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 3
      },
      re: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 3
      },
      xe: {
        minValue: 0,
        minValueInclusive: true,
        maxValue: 100,
        maxValueInclusive: true,
        available: true,
        notAvailableReason: '',
        selectAlternativeStep: 0,
        preferredAlternativeValue: 0,
        additionalInfo: '',
        decimalPlaces: 3
      }
    }),
    fetchedProjectId$: of('projectId'),
    fetchedSupplyId$: of('supplyId'),
  } as Partial<SupplyFacade>;

  beforeEach(() => {
    supplyService = { getSupplyOptions: jest.fn() } as unknown as jest.Mocked<SupplyService>;
    applyService = { applyAfterChangeState: true } as unknown as jest.Mocked<ApplyStateService>;

    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [provideMockActions(() => actions$), 
                 provideMockStore(), 
                 SupplyDataAccessConfig,        
                 { provide: SupplyFacade, useFactory: () => supplyFacadeStub},
                 { provide: SupplyService, useValue: supplyService },
                 { provide: ApplyStateService, useValue: applyService },
                 SupplyEffects
      ],
    });

    effects = TestBed.inject(SupplyEffects);
  })

  describe('getSupplyOptions$', () => {
    it('should work', () => {

      //Arrange
      const action = SupplyActions.initializeSupply({projectId:'projId', supplyId: 'supplyId'});
      const supply: SupplyEntity = {};
      const outcome = SupplyActions.initializeSupplySuccess({projectId: 'projId', supplyId: 'supplyId', supply});
      const response = cold('-a|', {a:supply});
      const expected = cold('--b', {b: outcome})

      //Act
      actions$ = hot('-a', {a: action});
      supplyService.getSupplyOptions.mockReturnValue(response);
      
      //Assert
      expect(effects.getSupplyOptions$).toBeObservable(expected);

    });
  });  
  
  it('should fail and return an action with the error', () => {
    const action = SupplyActions.initializeSupply({projectId: '', supplyId: '' });
    const error = new Error('some error') as any;
    const errorText = 'SomeError' as any;
    const outcome = SupplyActions.initializeSupplyFailure({error});

    actions$ = hot('-a|', { a: action });
    const response = cold('-#|', {}, error);
    supplyService.getSupplyOptions.mockReturnValue(response);

    const expected = cold('--(b|)', { b: outcome });
    expect(effects.getSupplyOptions$).toBeObservable(expected);
  });
  
  describe('applyAfterUpdateSupplyOptionsSuccess$', () => {
    it('should NOT dispatch updateSupply if applyAfterChangeState is false', () => {
      applyService.applyAfterChangeState = false;
      const action = SupplyActions.updateSupplyOptionsSuccess({ supply: {}, withUlteriorGetPhaseFaultLevels: false });
      actions$ = hot('-a', { a: action });
      const expected = cold('---'); // no emissions
      expect(effects.applyAfterUpdateSupplyOptionsSuccess$).toBeObservable(expected);
    });

    it('should dispatch updateSupply when applyAfterChangeState is true (updateSupplyOptionsSuccess)', () => {
      applyService.applyAfterChangeState = true;
      const action = SupplyActions.updateSupplyOptionsSuccess({ supply: {}, withUlteriorGetPhaseFaultLevels: false });
      actions$ = hot('-a', { a: action });
      const expected = cold('-a', {
        a: SupplyActions.updateSupply({
          projectId: 'projectId',
          supplyId: 'supplyId',
          viewSupply: {id: 'supplyId'} // Added at least the id property for a more complete test
        })
      });
      expect(effects.applyAfterUpdateSupplyOptionsSuccess$).toBeObservable(expected);
      expect(applyService.applyAfterChangeState).toBe(false);
    });

    it('should dispatch updateSupply when applyAfterChangeState is true (getFaultLevelsSuccess)', () => {
      applyService.applyAfterChangeState = true;
      const action = SupplyActions.getFaultLevelsSuccess({
        typeOfFaultLevel: 'Phase',
        faultLevels: {faultCurrent: 0, powerFactor: 0, re: 0, xe: 0, ze: 0},
        withUlteriorGetEarthFaultLevels: false
      });
      actions$ = hot('-a', { a: action });
      const expected = cold('-a', {
        a: SupplyActions.updateSupply({
          projectId: 'projectId',
          supplyId: 'supplyId',
          viewSupply: {id: 'supplyId'} // Added at least the id property for a more complete test
        })
      });
      expect(effects.applyAfterUpdateSupplyOptionsSuccess$).toBeObservable(expected);
      expect(applyService.applyAfterChangeState).toBe(false);
    });
  });
});
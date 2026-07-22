import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Action } from '@ngrx/store';
import { languageEnglish } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';

import { LoadEffects } from './load.effects';
import { LoadFacade } from './load.facade';
import * as LoadActions from './load.actions';
import { LoadDataAccessConfig } from '../config/load.config';
import { LoadService } from '../services/load.services';

describe('LoadEffects', () => {
  let actions$: Observable<Action> = of();
  let effects: LoadEffects;
  let loadFacadeStub: Partial<LoadFacade>;
  let loadService: LoadService;

  const booleanOption = { available: true, notAvailableReason: '' };
  const numberOption = {
    minValue: 0,
    minValueInclusive: true,
    maxValue: 100,
    maxValueInclusive: true,
    available: true,
    notAvailableReason: '',
    decimalPlaces: 0,
    selectAlternativeStep: 0,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  };
  const selectionOption = { availableOptions: [{ value: 100, description: 'Test', available: true }] };

  function createViewLoad(current: number, preferredLoadCurrent: number): any {
    return {
      loading: {
        current,
        powerFactor: 0.95,
        thirdHarmonic: 5,
      },
      currentState: {
        loadType: {
          id: 100,
          isDomesticLighting: false,
          lengthToFirstFitting: 0,
          installedInLocationWhichRequiresAfdd: false,
          socketIsForSpecificEquipment: false,
          socketUsedByInstructedOrSkilledPerson: false,
          socketUsedUnderSupervision: false,
          socketNotInDwelling: false,
        },
      },
      options: {
        loadType: {
          id: selectionOption,
          preferredLoadCurrent,
          isDomesticLighting: booleanOption,
          lengthToFirstFitting: numberOption,
          installedInLocationWhichRequiresAfdd: booleanOption,
          socketIsForSpecificEquipment: booleanOption,
          socketUsedByInstructedOrSkilledPerson: booleanOption,
          socketUsedUnderSupervision: booleanOption,
          socketNotInDwelling: booleanOption,
        },
      },
    };
  }

  beforeEach(() => {
    loadService = {} as unknown as LoadService;
    loadFacadeStub = {
      fetchedLoad$: of(createViewLoad(50, 10)),
      fetchedProjectId$: of('project-id'),
      fetchedLoadId$: of('load-id'),
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: [languageEnglish],
            defaultLang: languageEnglish,
          },
        }),
      ],
      providers: [
        LoadEffects,
        provideMockActions(() => actions$),
        LoadDataAccessConfig,
        provideMockStore(),
        { provide: LoadFacade, useValue: loadFacadeStub },
        { provide: LoadService, useValue: loadService },
      ],
    });

    effects = TestBed.inject(LoadEffects);
  });
  it('should create', () => {
    expect(true).toBeTruthy();
  });

  describe('preferredDesignCurrentOnLoadTypeChange$', () => {
    it('should dispatch setCurrent when preferredLoadCurrent changes after loadTypeId update', () => {
      loadFacadeStub.fetchedLoad$ = hot('--a', { a: createViewLoad(50, 10) });

      const setLoadTypeIdAction = LoadActions.setLoadTypeId({ id: 100 });
      const updateLoadOptionsSuccessAction = LoadActions.updateLoadOptionsSuccess({ load: createViewLoad(50, 10) });

      actions$ = hot('-a-b', { a: setLoadTypeIdAction, b: updateLoadOptionsSuccessAction });
      const expected = cold('---c', {
        c: LoadActions.setCurrent({ current: 10 }),
      });

      expect(effects.preferredDesignCurrentOnLoadTypeChange$).toBeObservable(expected);
    });
  });
});

// describe('init$', () => {
//   it('should work', () => {
//     actions = hot('-a-|', { a: LoadActions.getLoadOptions() });

//     const expected = hot('-a-|', { a: LoadActions.loadLoadSuccess({ load: [] }) });

//     expect(effects.getLoadOptions$$).toBeObservable(expected);
//   });
// });

// TODO add tests.

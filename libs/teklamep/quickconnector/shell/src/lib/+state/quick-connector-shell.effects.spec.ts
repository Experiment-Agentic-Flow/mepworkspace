/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { QCEffects } from './quick-connector-shell.effects';
import { Observable, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EffectsModule } from '@ngrx/effects';
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from 'jasmine-marbles';

import { SolutionService } from '../solution-service/solution-service.service';
import * as actions from '../+state/quick-connector-shell.actions';
import { StateMocks } from '../mocks/state.mocks';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DataProviderMock } from '../mocks/data.provider.mock';
import { DiscoveryService } from '../discovery-service/discovery.service';
import { using } from 'jasmine-test-cases';
import { SolutionsState } from './quick-connector-shell.reducer';
import { Store } from '@ngrx/store';

describe('QCEffects', () => {
  let qcEffects: QCEffects;
  let actions$: Observable<any>;

  const state = {
    Solutions: {
      solutions: StateMocks.solutionsWithArticleData,
      solutionsWithDescriptions: null,
      selectedSolution: null,
      showSolutionsLoadingScreen: true,
      error: null,
    },
    Error: {
      error: null,
    },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule, EffectsModule.forRoot([])],
      providers: [
        QCEffects,
        SolutionService,
        ErrorHandlerService,
        provideMockStore({ initialState: state }),
        provideMockActions(() => actions$),
        {
          provide: 'discoveryApiUrl',
          useValue: '',
        },
        {
          provide: 'nsApiUrl',
          useValue: '',
        },
      ],
    });
    qcEffects = TestBed.inject(QCEffects);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('loadSolutions', () => {
    actions$ = hot('-a', {
      a: actions.loadSolutions(),
    });
    spyOn((qcEffects as any).solutionService, 'getSolutions').and.returnValue(of(StateMocks.solutions));
    expect(qcEffects.loadSolutions$).toBeObservable(
      hot('-a', {
        a: actions.loadSuccess({
          solutions: StateMocks.solutions,
        }),
      })
    );
  });

  it('loadSolutions throw error', () => {
    actions$ = hot('-a', {
      a: actions.loadSolutions(),
    });
    spyOn((qcEffects as any).solutionService, 'getSolutions').and.returnValue(
      cold('#', {}, { message: 'Error', stack: {} })
    );

    expect(qcEffects.loadSolutions$).toBeObservable(
      hot('-a', {
        a: actions.error({ error: { message: 'Error', stack: {} } }),
      })
    );
  });

  it('loadEntities', () => {
    actions$ = hot('-a', {
      a: actions.loadSuccess({ solutions: StateMocks.solutionsWithArticleData }),
    });

    const service = TestBed.inject(DiscoveryService);

    spyOn(service, 'getComponents').and.returnValue(cold('b|', { b: DataProviderMock.entities }));

    expect(qcEffects.loadEntities$).toBeObservable(
      hot('-a', {
        a: actions.loadDescriptions({
          entities: StateMocks.entities,
        }),
      })
    );
  });

  it('loadEntities - no solutions', () => {
    const store = TestBed.inject<Store<SolutionsState>>(Store);
    const spyDispatch = spyOn(store, 'dispatch');

    actions$ = hot('-a', {
      a: actions.loadSuccess({ solutions: StateMocks.noSolutions }),
    });

    qcEffects.retrievingSolutionsHideLoading$.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(
        actions.loadDescriptionsSuccess({solutionsWithDescription: []})
      )
    );
  });

  it('loadEntities - direct connection', () => {
    const store = TestBed.inject<Store<SolutionsState>>(Store);
    const spyDispatch = spyOn(store, 'dispatch');

    actions$ = hot('-a', {
      a: actions.loadSuccess({ solutions: StateMocks.directConnectionSolution }),
    });

    qcEffects.retrievingSolutionsHideLoading$.subscribe(() =>
      expect(spyDispatch).toHaveBeenCalledWith(
        actions.loadDescriptionsSuccess({solutionsWithDescription: StateMocks.directConnectionSolution})
      )
    );
  });

  it('loadEntitites throw error', () => {
    actions$ = hot('-a', {
      a: actions.loadSuccess({ solutions: StateMocks.solutionsWithArticleData }),
    });

    const service = TestBed.inject(DiscoveryService);

    spyOn(service, 'getComponents').and.returnValue(cold('#', {}, { message: 'Error', stack: {} }));

    expect(qcEffects.loadEntities$).toBeObservable(
      hot('-a', {
        a: actions.error({ error: { message: 'Error', stack: {} } }),
      })
    );
  });

  it('loadDescriptions - with diameters', () => {
    actions$ = hot('-a', {
      a: actions.loadDescriptions({ entities: StateMocks.entitiesWithDiameters }),
    });

    expect(qcEffects.loadDescriptions$).toBeObservable(
      hot('-a', {
        a: actions.loadDescriptionsSuccess({
          solutionsWithDescription: StateMocks.solutionsWithArticleDataNewDescriptionWithDiameters,
        }),
      })
    );
  });

  it('loadDescriptions - without diameters', () => {
    actions$ = hot('-a', {
      a: actions.loadDescriptions({ entities: StateMocks.entitiesWithoutDiameters }),
    });

    expect(qcEffects.loadDescriptions$).toBeObservable(
      hot('-a', {
        a: actions.loadDescriptionsSuccess({
          solutionsWithDescription: StateMocks.solutionsWithArticleDataNewDescriptionWithoutDiameters,
        }),
      })
    );
  });

  it('loadDescriptions - with pressure stage', () => {
    actions$ = hot('-a', {
      a: actions.loadDescriptions({ entities: StateMocks.entitiesWithPressureStage }),
    });

    expect(qcEffects.loadDescriptions$).toBeObservable(
      hot('-a', {
        a: actions.loadDescriptionsSuccess({
          solutionsWithDescription: StateMocks.solutionsWithArticleDataNewDescriptionWithPressureStage,
        }),
      })
    );
  });

  using
    .cases(
      [actions.loadSolutions()]
    )
    .it('retrievingSolutionsShowLoading', (action) => {
      actions$ = hot('-a', {
        a: action,
      });

      expect(qcEffects.retrievingSolutionsShowLoading$).toBeObservable(
        hot('-a', {
          a: actions.retrievingSolutionsShowLoadingScreen({
            showRetrievingSolutionsLoading: true,
          }),
        })
      );
    });

  it('retrievingSolutionsHideLoading', () => {
    actions$ = hot('-a', {
      a: actions.loadDescriptionsSuccess({
        solutionsWithDescription: [],
      }),
    });

    expect(qcEffects.retrievingSolutionsHideLoading$).toBeObservable(
      hot('-a', {
        a: actions.retrievingSolutionsShowLoadingScreen({
          showRetrievingSolutionsLoading: false,
        }),
      })
    );
  });
});

import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as OrchestrationActions from './orchestration.actions';
import { orchestrationQuery } from './orchestration.selectors';
import { OrchestrationFacade } from './orchestration.facade';
import { initialState, OrchestrationPartialState, ActionWithFeatureFlag } from './orchestration.reducer';

describe('OrchestrationFacade', () => {
  let store: MockStore<OrchestrationPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OrchestrationFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<OrchestrationPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(OrchestrationFacade);
    expect(subject).toBeTruthy();
  });

  it('actionsWithFeatureFlag$ should return the actionsWithFeatureFlag provided by selector from store', () => {
    const expectedActionsWithFeatureFlag: ActionWithFeatureFlag[] = [
      {
        flag: 'TruEst_TestFeatureFlag',
        action: OrchestrationActions.navigateToHome(),
        isExecuted: false,
      },
    ];

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === orchestrationQuery.getActionsWithFeatureFlag) {
        return of(expectedActionsWithFeatureFlag);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(OrchestrationFacade);
    const emits = [];
    subject.actionsWithFeatureFlag$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expectedActionsWithFeatureFlag);
  });
});

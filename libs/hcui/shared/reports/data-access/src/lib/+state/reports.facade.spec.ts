import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import { initialState, ReportsPartialState } from './reports.reducer';
import { ReportsFacade } from './reports.facade';

describe('ReportsFacade', () => {
  let facade: ReportsFacade;
  let store: MockStore<ReportsPartialState>;
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ReportsFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<ReportsPartialState>;
  });

  it('should be created', () => {
    facade = TestBed.inject(ReportsFacade);
    expect(facade).toBeTruthy();
  });

});

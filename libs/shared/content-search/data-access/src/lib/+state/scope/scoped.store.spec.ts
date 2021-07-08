import { TestBed } from '@angular/core/testing';
import { createAction, Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject } from 'rxjs';
import { initialFilterState } from '../filters/search-filter.reducer';
import { initialSearchState } from '../search/search.reducer';
import { getSearchTerm } from '../search/search.selectors';
import { createActionWithScope } from './scope.actions';
import { ScopeService } from './scope.service';
import { ScopedStore } from './scoped.store';

describe('ScopedStore', () => {
  const scopeKey = 'scopeA';
  beforeEach(() => {
    const initialState = {
      contentSearch: {
        ['scopeA']: { search: { ...initialSearchState, searchTerm: 'search-term-a' } },
        ['scopeB']: { search: { ...initialSearchState, searchTerm: 'search-term-b' } },
      },
    };
    const scopeService = MockService(ScopeService, {
      scopeKey: scopeKey,
      registeredScope$: of(scopeKey),
    });
    TestBed.configureTestingModule({
      providers: [ScopedStore, { provide: ScopeService, useValue: scopeService }, provideMockStore({ initialState })],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ScopedStore);
    expect(subject).toBeTruthy();
  });

  it('should dispatch actions with the current feature scope', () => {
    const store = TestBed.inject(Store);
    store.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ScopedStore);
    const mockAction = createAction('[TESTING] MOCK_ACTION');
    subject.dispatch(mockAction);

    expect(store.dispatch).toHaveBeenCalledWith(createActionWithScope(scopeKey, mockAction));
  });

  it('should ONLY select state from the current feature scope', () => {
    const subject = TestBed.inject(ScopedStore);

    const emits = [];
    subject.select(getSearchTerm).subscribe((v) => emits.push(v));

    expect(emits[0]).toEqual('search-term-a');
  });

  it('should ONLY select state when the current feature scope has been registered', () => {
    const scopeService = TestBed.inject(ScopeService);
    const scopeSubject = new ReplaySubject<string>(1);
    scopeService.registeredScope$ = scopeSubject.asObservable();
    const subject = TestBed.inject(ScopedStore);

    const emits = [];
    subject.select(getSearchTerm).subscribe((v) => emits.push(v));
    scopeSubject.next(scopeKey);

    expect(emits[0]).toEqual('search-term-a');
  });

  it('should stop listening to state when destroyed', () => {
    const subject = TestBed.inject(ScopedStore);

    const emits = [];
    const subscription = subject.select(getSearchTerm).subscribe((v) => emits.push(v));

    subject.ngOnDestroy();
    expect(subscription.closed).toBeTruthy();
  });
});

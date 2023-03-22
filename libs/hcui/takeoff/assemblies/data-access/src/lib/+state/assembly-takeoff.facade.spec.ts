import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import cloneDeep from 'lodash/cloneDeep';
import { ReplaySubject } from 'rxjs';
import { AssemblyTakeoffFacade } from './assembly-takeoff.facade';
import { initialState } from './assembly-takeoff.reducer';

describe('AssemblyTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyTakeoffFacade, provideMockStore(cloneDeep(initialState)), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyTakeoffFacade);
    expect(subject).toBeTruthy();
  });
});

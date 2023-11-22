import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of } from 'rxjs';
import { EstimateAssembliesTakeoffEffects } from './estimate-assemblies-takeoff.effects';
import { EstimateAssembliesTakeoffState, initialState } from './estimate-assemblies-takeoff.reducer';
import * as EstimateAssembliesTakeoffQuery from './estimate-assemblies-takeoff.selectors';

describe('EstimateAssembliesTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [EstimateAssembliesTakeoffEffects, provideMockActions(() => actions$), provideMockStore({ initialState })],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(EstimateAssembliesTakeoffEffects);
    expect(subject).toBeTruthy();
  });
});

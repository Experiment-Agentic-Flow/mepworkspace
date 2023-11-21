import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EstimateAssembliesGridFacade } from './estimate-assemblies-grid.facade';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as estimateAssembliesTakeoffActions from '../estimate-assemblies-takeoff.actions';

describe('EstimateAssembliesGridFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [EstimateAssembliesGridFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('refreshEstimateAssemblies$ should have been called', () => {
    const subject = TestBed.inject(EstimateAssembliesGridFacade);
    const emits = [];

    subject.refreshEstimateAssemblies$.subscribe((replaceItem) => emits.push(replaceItem));

    actions$.next(estimateAssembliesTakeoffActions.refreshEstimateAssemblies());

    expect(emits[0]).toEqual({ type: '[Estimate Assemblies Takeoff] Refresh Estimate Assemblies' });
  });
});

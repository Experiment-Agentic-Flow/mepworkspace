import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SharedTakeoffState } from '../shared-takeoff.reducer';
import { TakeoffLaborFacade } from './takeoff-labor.facade';
import * as TakeoffLaborQuery from './takeoff-labor.selectors';

describe('TakeoffLaborFacade', () => {
  let actions$: ReplaySubject<any>;
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
    isLoaded: false,
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [TakeoffLaborFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffLaborFacade);
    expect(subject).toBeTruthy();
  });

  describe('takeoffLabor$', () => {
    it('should emit the currently active takeoffs labor model', () => {
      const labor = <any>{
        labor: 24.77,
        laborUnit: 1,
        laborTotal: 247.7,
      };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffLaborQuery.getTakeoffLabor, labor);
      const subject = TestBed.inject(TakeoffLaborFacade);

      const emits = [];
      subject.takeoffLabor$.subscribe((labor) => emits.push(labor));

      expect(emits[0]).toEqual(labor);
    });
  });
});

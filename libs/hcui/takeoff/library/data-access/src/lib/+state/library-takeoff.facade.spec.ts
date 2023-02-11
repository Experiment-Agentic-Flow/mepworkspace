import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import cloneDeep from 'lodash/cloneDeep';
import { ReplaySubject } from 'rxjs';
import { LibraryTakeoffFacade } from './library-takeoff.facade';
import { initialState } from './library-takeoff.reducer';
import * as LibraryTakeoffSelector from './library-takeoff.selectors';

describe('LibraryTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [LibraryTakeoffFacade, provideMockStore(cloneDeep(initialState)), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('availableSizes$', () => {
    it('should provide the list of available sizes in state', () => {
      const expectedSizes = ['size-a', 'size-b'];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(LibraryTakeoffSelector.getAvailableSizes, [...expectedSizes]);

      const subject = TestBed.inject(LibraryTakeoffFacade);
      let actualSizes;
      subject.availableSizes$.subscribe((sizes) => (actualSizes = sizes));

      expect(actualSizes).toEqual(expectedSizes);
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { LibraryTakeoffFacade } from './library-takeoff.facade';
import { LibraryTakeoffState } from './library-takeoff.reducer';
import * as LibraryTakeoffSelector from './library-takeoff.selectors';

describe('LibraryTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;
  const initialState: LibraryTakeoffState = {
    material: undefined,
    itemSize: undefined,
    availableSizes: [],
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [LibraryTakeoffFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });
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

  describe('sizeSelected', () => {
    it('should dispatch the size selected action containing the selected size', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(LibraryTakeoffFacade);
      subject.sizeSelected('1x1');

      expect(dispatchSpy).toHaveBeenCalledWith(LibraryTakeoffAction.sizeSelected({ size: '1x1' }));
    });
  });

  describe('takeoffComitted', () => {
    it('should dispatch the size selected action containing the selected size', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(LibraryTakeoffFacade);
      subject.takeoffComitted();

      expect(dispatchSpy).toHaveBeenCalledWith(LibraryTakeoffAction.takeoffCommitted());
    });
  });
});

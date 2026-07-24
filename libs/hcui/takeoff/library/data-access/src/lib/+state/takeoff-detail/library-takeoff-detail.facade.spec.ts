import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as LibraryTakeoffAction from '../library-takeoff.actions';
import { LibraryTakeoffDetailFacade } from './library-takeoff-detail.facade';
import * as LibraryTakeoffSelector from '../library-takeoff.selectors';

describe('LibraryTakeoffDetailFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [LibraryTakeoffDetailFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('availableSizes$', () => {
    it('should provide the list of available sizes in state', () => {
      const expectedSizes = ['size-a', 'size-b'];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(LibraryTakeoffSelector.getAvailableSizes, [...expectedSizes]);

      const subject = TestBed.inject(LibraryTakeoffDetailFacade);
      let actualSizes;
      subject.availableSizes$.subscribe((sizes) => (actualSizes = sizes));

      expect(actualSizes).toEqual(expectedSizes);
    });
  });

  describe('selectedSize$', () => {
    it('should provide the selected size in state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(LibraryTakeoffSelector.getLibraryTakeoffState, { itemSize: 'item-size' } as any);

      const subject = TestBed.inject(LibraryTakeoffDetailFacade);
      let selectedSize;
      subject.selectedSize$.subscribe((size) => (selectedSize = size));

      expect(selectedSize).toEqual('item-size');
    });
  });

  describe('sizeSelected', () => {
    it('should dispatch the size selected action containing the selected size', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(LibraryTakeoffDetailFacade);
      subject.sizeSelected('1x1');

      expect(dispatchSpy).toHaveBeenCalledWith(LibraryTakeoffAction.sizeSelected({ size: '1x1' }));
    });
  });
});

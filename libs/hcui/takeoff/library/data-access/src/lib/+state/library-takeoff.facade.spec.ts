import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of } from 'rxjs';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { LibraryTakeoffFacade } from './library-takeoff.facade';
import { LibraryTakeoffState } from './library-takeoff.reducer';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';

describe('LibraryTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<LibraryTakeoffState>;

  const initialState: LibraryTakeoffState = {
    contentCatalog: undefined,
    itemSize: undefined,
    installationType: undefined,
    material: undefined,
    color: undefined,
    finish: undefined,
    upc: undefined,
    availableSizes: [],
    priceOrigin: null,
    discountOrigin: null,
    discountMultiplier: 1,
    unitPrice: 0,
    laborOrigin: null,
    laborType: null,
  };

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [LibraryTakeoffFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<LibraryTakeoffState>;
  });

  afterEach(() => {
    jest.resetAllMocks();
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('takeoffLibraryContent', () => {
    it('should dispatch the takeoffLibraryContent action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(LibraryTakeoffFacade);
      subject.takeoffLibraryContent('catalog', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        LibraryTakeoffAction.takeoffLibraryContent({ catalog: 'catalog', itemId: 'item-id' })
      );
    });
  });

  describe('takeoffRecommendedLibraryContent', () => {
    it('should dispatch the takeoffRecommendedLibraryContent action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(LibraryTakeoffFacade);
      subject.takeoffRecommendedLibraryContent('catalog', 'item-id', { id: 'id' } as any);

      expect(dispatchSpy).toHaveBeenCalledWith(
        LibraryTakeoffAction.takeoffRecommendedLibraryContent({
          catalog: 'catalog',
          itemId: 'item-id',
          annotationGroup: { id: 'id' } as any,
        })
      );
    });
  });

  it('selectedSize$ should return itemSize value', () => {
    const state = { itemSize: 'size' };
    const getSelectedSizeSpy = jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === LibraryTakeoffQuery.getLibraryTakeoffState) {
        return of(state);
      }
    });
    const subject = TestBed.inject(LibraryTakeoffFacade);

    const emits = [];
    subject.selectedSize$.subscribe((selectedSize) => emits.push(selectedSize));

    expect(emits[0]).toEqual(state.itemSize);
    expect(getSelectedSizeSpy).toHaveBeenCalled();
  });
});

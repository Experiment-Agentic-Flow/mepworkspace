import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of } from 'rxjs';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { LibraryTakeoffFacade } from './library-takeoff.facade';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';
import { Store } from '@ngrx/store';
import { LibraryTakeoffState } from './library-takeoff.reducer';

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
    availableSizes: [],
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    
    TestBed.configureTestingModule({
      imports: [],
      providers: [LibraryTakeoffFacade, provideMockStore({initialState}), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<LibraryTakeoffState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('takeoffLibraryContent', () => {
    it('should dispatch the takeoffLibraryContent action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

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
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(LibraryTakeoffFacade);
      subject.takeoffRecommendedLibraryContent('catalog', 'item-id', { id: 'id' } as any);

      expect(dispatchSpy).toHaveBeenCalledWith(
        LibraryTakeoffAction.takeoffRecommendedLibraryContent({ catalog: 'catalog', itemId: 'item-id', annotationGroup: { id: 'id' } as any})
      );
    });
  });

  it('selectedSize$ should return itemSize value', () => {
    const state = { itemSize: 'size' };
    const getSelectedSizeSpy = spyOn(store, 'select').and.callFake((selector) => {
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

  it('installationType$ should return installationType value', () => {
    const state = { installationType: 'installationType' };
    const getInstallationTypeSpy = spyOn(store, 'select').and.callFake((selector) => {
      if (selector === LibraryTakeoffQuery.getLibraryTakeoffState) {
        return of(state);
      }
    });
    const subject = TestBed.inject(LibraryTakeoffFacade);

    const emits = [];
    subject.installationType$.subscribe((installationType) => emits.push(installationType));

    expect(emits[0]).toEqual(state.installationType);
    expect(getInstallationTypeSpy).toHaveBeenCalled();
  });

  it('material$ should return material value', () => {
    const state = { material: 'material' };
    const getMaterialSpy = spyOn(store, 'select').and.callFake((selector) => {
      if (selector === LibraryTakeoffQuery.getLibraryTakeoffState) {
        return of(state);
      }
    });
    const subject = TestBed.inject(LibraryTakeoffFacade);

    const emits = [];
    subject.material$.subscribe((material) => emits.push(material));

    expect(emits[0]).toEqual(state.material);
    expect(getMaterialSpy).toHaveBeenCalled();
  });

  it('color$ should return color value', () => {
    const state = { material: 'color' };
    const getColorSpy = spyOn(store, 'select').and.callFake((selector) => {
      if (selector === LibraryTakeoffQuery.getLibraryTakeoffState) {
        return of(state);
      }
    });
    const subject = TestBed.inject(LibraryTakeoffFacade);

    const emits = [];
    subject.color$.subscribe((color) => emits.push(color));

    expect(emits[0]).toEqual(state.color);
    expect(getColorSpy).toHaveBeenCalled();
  });

  it('finish$ should return finish value', () => {
    const state = { material: 'finish' };
    const getFinishSpy = spyOn(store, 'select').and.callFake((selector) => {
      if (selector === LibraryTakeoffQuery.getLibraryTakeoffState) {
        return of(state);
      }
    });
    const subject = TestBed.inject(LibraryTakeoffFacade);

    const emits = [];
    subject.finish$.subscribe((finish) => emits.push(finish));

    expect(emits[0]).toEqual(state.finish);
    expect(getFinishSpy).toHaveBeenCalled();
  });
});

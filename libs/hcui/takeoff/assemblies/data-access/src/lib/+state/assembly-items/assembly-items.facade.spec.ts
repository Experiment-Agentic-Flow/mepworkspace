import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as AssemblyItemsAction from './assembly-items.actions';
import { AssemblyItemsFacade } from './assembly-items.facade';
import { AssemblyCategory, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';

describe('AssemblyFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyItemsFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyItemsFacade);
    expect(subject).toBeTruthy();
  });

  describe('Favorite Item Added', () => {
    it('should dispatch the assemblyFavoriteItemAdded action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.favoriteItemAdded('abc', 'cat');

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyItemsAction.assemblyFavoriteItemAdded({itemId: 'abc', catalog: 'cat'}));
    });
  });

  describe('Custom Item Added', () => {
    it('should dispatch the assemblyCustomItemAdded action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.customItemAdded(<any>{id: 'abc', catalog: 'cat'});

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyItemsAction.assemblyCustomItemAdded({item: <any>{id: 'abc', catalog: 'cat'}}));
    });
  });

  describe('Library Item Added', () => {
    it('should dispatch the assemblyLibraryItemAdded action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.libraryItemAdded('abc', 'cat');

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyItemsAction.assemblyLibraryItemAdded({itemId: 'abc', catalog: 'cat'}));
    });
  });

  describe('Assembly Added', () => {
    it('should dispatch the assemblyItemsAdded action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.assemblyAdded('abc', 'cat');

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyItemsAction.assemblyAdded({itemId: 'abc', catalog: 'cat'}));
    });
  });

  describe('Item deleted', () => {
    it('should dispatch the size selected action containing the selected size', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.itemDeleted('123456');

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: '123456' }));
    });
  });

  describe('Item Count Changed', () => {
    it('should dispatch the itemsCountChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.itemCountChanged('123', 4);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: '123', count: 4 })
      );
    });
  });

  describe('Item Frequency Changed', () => {
    it('should dispatch the itemsFrequencyChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.itemFrequencyChanged('123', 4);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: '123', frequency: 4 })
      );
    });
  });

  describe('Item MeasureType Changed', () => {
    it('should dispatch the measureTypeChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.itemMeasureTypeChanged('123', ItemMeasureType.Count);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyItemsAction.assemblyItemMeasureTypeChanged({ assemblyItemId: '123', measureType: ItemMeasureType.Count })
      );
    });
  });

  describe('itemCalculationBaseChanged', () => {
    it('should dispatch the assemblyItemCalculationBaseChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.itemCalculationBaseChanged('111', CalculationBaseType.Count);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyItemsAction.assemblyItemCalculationBaseChanged({ assemblyItemId: '111', calculationBase: CalculationBaseType.Count })
      );
    });
  });

  describe('assemblyCategory', () => {
    it('should emit the currently takeoff context', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyCategory, AssemblyCategory.SpecializedBase);

      const subject = TestBed.inject(AssemblyItemsFacade);

      expect(subject.assemblyCategory()).toEqual(AssemblyCategory.SpecializedBase);
    });
  });
});

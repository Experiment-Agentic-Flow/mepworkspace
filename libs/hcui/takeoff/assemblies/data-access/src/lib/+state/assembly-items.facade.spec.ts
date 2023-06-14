import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AssemblyTakeoffFacade } from './assembly-takeoff.facade';
import { AssemblyItemsFacade, AssemblyTakeoffAction } from '../..';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('AssemblyItemsFacade', () => {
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

  describe('sizeSelected', () => {
    it('should dispatch the size selected action containing the selected size', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.assemblyItemDeleted('123456');

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblyItemDeleted({ itemId: '123456' }));
    });
  });

  describe('itemsCountChanged', () => {
    it('should dispatch the itemsCountChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.itemsCountChanged('123', 4);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: '123', count: 4 })
      );
    });
  });

  describe('itemsFrequencyChanged', () => {
    it('should dispatch the itemsFrequencyChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.itemsFrequencyChanged('123', 4);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyTakeoffAction.assemblyItemHowOftenChanged({ itemId: '123', frequency: 4 })
      );
    });
  });

  describe('itemMeasureTypeChanged', () => {
    it('should dispatch the measureTypeChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AssemblyItemsFacade);
      subject.measureTypeChanged('123', ItemMeasureType.Count);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '123', measureType: ItemMeasureType.Count })
      );
    });
  });
});

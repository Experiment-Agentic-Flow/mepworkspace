import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffManagerFacade } from './quantity-takeoff-manager.facade';
import * as QuantityTakeoffManagerSelector from './quantity-takeoff-manager.selectors';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('QuantityTakeoffManagerFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [QuantityTakeoffManagerFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('selectedRowItem$', () => {
    it('should provide the selected row from state', () => {
      const expectedResult = {
        id: '1',
        itemDescription: 'item',
        itemType: QuantityTakeoffItemType.other,
      } as QuantityTakeoffItem;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffManagerSelector.getSelectedRowItem, expectedResult);

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      let actualResult;
      subject.selectedRowItem$.subscribe((row) => (actualResult = row));

      expect(actualResult).toEqual(expectedResult);
    });
  });

  describe('getUpdatedItemType$', () => {
    it('should provide the updated Item type from state', () => {
      const expectedResult = QuantityTakeoffItemType.other;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffManagerSelector.getUpdatedItemType, expectedResult);

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      let actualResult;
      subject.getUpdatedItemType$.subscribe((it) => (actualResult = it));

      expect(actualResult).toEqual(expectedResult);
    });
  });

  describe('rowSelected', () => {
    it('should update Selected row', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const row = { id: '1', itemDescription: 'item', itemType: QuantityTakeoffItemType.other } as QuantityTakeoffItem;

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.rowSelected(row);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.rowSelected({ value: row }));
    });
  });

  describe('setUpdatedItemType', () => {
    it('should set updated Item Type', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.setUpdatedItemType(QuantityTakeoffItemType.other);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.setUpdatedItemType({ value: QuantityTakeoffItemType.other })
      );
    });
  });

  describe('clearItemTypeSelection', () => {
    it('should clear Item Type selection', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.clearUpdatedItemType();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.clearUpdatedItemType());
    });
  });

  describe('resetIsTakeoffManagerLoaded', () => {
    it('should reset takeoff manager loaded', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.resetIsTakeoffManagerLoaded();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.resetIsTakeoffManagerLoaded());
    });
  });
  describe('takeoffItemDelete', () => {
    it('should delete Item', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.deleteQuantityTakeoffItem('1');

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.itemDelete({ id: '1' }));
    });
  });

  describe('setCurrentGridState', () => {
    it('should dispatch setCurrentGridState action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const gridState = { id: 'default', name: 'Default', gridConfig: { filterPanel: true } };

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.setCurrentGridState(gridState);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.setCurrentGridState({ gridState }));
    });
  });

  describe('setGridEdited', () => {
    it('should dispatch setGridEdited action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const edited = true;

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.setGridEdited(edited);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.setGridEdited({ edited }));
    });
  });

  describe('set3DObjectsToHighlight', () => {
    it('should dispatch set3DObjectsToHighlight action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const value = [1, 2, 3];

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.set3DObjectsToHighlight(value);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.set3DObjectsToHighlight({ value }));
    });
  });

  describe('clear3DObjectsToHighlight', () => {
    it('should dispatch clear3DObjectsToHighlight action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.clear3DObjectsToHighlight();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.clear3DObjectsToHighlight());
    });
  });

  describe('restoreQuantity', () => {
    it('should dispatch restoreQuantity action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const restoreRequest = { id: '1', fieldName: 'count', updatedQtyValue: '10' };

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.restoreQuantity(restoreRequest);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.restoreQuantity({ restoreRequest }));
    });
  });

  describe('updateItemType', () => {  
    it('should dispatch updateItemType action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const updateItemTypeRequest = { estimateId: '1', proposedItemTypeChange: QuantityTakeoffItemType.other, itemId: 'itemId' };

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.updateItemType(updateItemTypeRequest);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.updateItemType({ updateItemTypeRequest }));
    });
  });

  describe('resetQuantityTakeoffIdsAndIsTakeoffItemDeleted', () => {
    it('should dispatch resetQuantityTakeoffIdsAndIsTakeoffItemDeleted action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted());
    });
  });

  describe('loadColumnOptions', () => {
    it('should dispatch loadColumnOptions action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const estimateId = '1';

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.loadColumnOptions(estimateId);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.loadColumnOptions({ estimateId }));
    });
  });

  describe('clearDrawingSelection', () => {
    it('should dispatch clearDrawingSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.clearDrawingSelection();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.clearDrawingSelected());
    });
  });
});

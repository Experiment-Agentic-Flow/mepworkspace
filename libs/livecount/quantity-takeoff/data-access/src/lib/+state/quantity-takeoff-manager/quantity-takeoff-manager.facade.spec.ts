import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, throwError, of } from 'rxjs';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffManagerFacade } from './quantity-takeoff-manager.facade';
import * as QuantityTakeoffManagerSelector from './quantity-takeoff-manager.selectors';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';

describe('QuantityTakeoffManagerFacade', () => {
  let actions$: ReplaySubject<any>;
  let facade: QuantityTakeoffManagerFacade;
  let quantityTakeoffServiceMock: jest.Mocked<QuantityTakeoffService>;

  beforeEach(() => {
    quantityTakeoffServiceMock = {
      getPsetDefinitions: jest.fn(),
    } as unknown as jest.Mocked<QuantityTakeoffService>;
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [QuantityTakeoffManagerFacade, provideMockStore({}), provideMockActions(() => actions$),
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock },
      ],
    });
    facade = TestBed.inject(QuantityTakeoffManagerFacade);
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

  describe('resetQuantityTakeoffIdsAndIsTakeoffItemDeleted', () => {
    it('should dispatch resetQuantityTakeoffIdsAndIsTakeoffItemDeleted action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted());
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

  describe('getPsetDefinitions', () => {
    const connectFileIds = ['connect-id-1', 'connect-id-2'];

    it('should return successful response with array result when service returns object with psetDefinitions', () => {
      // Arrange
      const mockPsetDefinitions = [
        {
          connectFileId: 'connect-id-1',
          pSetDefinitions: [
            { pSetName: 'IfcPSet1', propertyName: 'Prop1', propertyType: 5 }
          ]
        }
      ];
      
      const mockResponse = {
        psetDefinitions: mockPsetDefinitions
      };
      
      quantityTakeoffServiceMock.getPsetDefinitions.mockReturnValue(of(mockResponse));

      // Act & Assert
      return new Promise<void>((resolve) => {
        facade.getPsetDefinitions(connectFileIds).subscribe(response => {
          expect(response.isSuccess).toBe(true);
          expect(response.psetDefinitions).toEqual([]);
          expect(quantityTakeoffServiceMock.getPsetDefinitions).toHaveBeenCalledWith(connectFileIds);
          resolve();
        });
      });
    });

    it('should handle null or undefined response from service', () => {
      // Arrange
      quantityTakeoffServiceMock.getPsetDefinitions.mockReturnValue(of(null));

      // Act & Assert
      return new Promise<void>((resolve) => {
        facade.getPsetDefinitions(connectFileIds).subscribe(response => {
          expect(response.isSuccess).toBe(true);
          expect(response.psetDefinitions).toEqual([]);
          expect(quantityTakeoffServiceMock.getPsetDefinitions).toHaveBeenCalledWith(connectFileIds);
          resolve();
        });
      });
    });

    it('should handle error from service', () => {
      // Arrange
      const mockError = new Error('API error');
      quantityTakeoffServiceMock.getPsetDefinitions.mockReturnValue(throwError(() => mockError));

      // Act & Assert
      return new Promise<void>((resolve) => {
        facade.getPsetDefinitions(connectFileIds).subscribe(response => {
          expect(response.isSuccess).toBe(false);
          expect(response.psetDefinitions).toEqual([]);
          expect(response.error).toBe(mockError);
          expect(quantityTakeoffServiceMock.getPsetDefinitions).toHaveBeenCalledWith(connectFileIds);
          resolve();
        });
      });
    });

    it('should handle empty array response from service', () => {
      // Arrange
      quantityTakeoffServiceMock.getPsetDefinitions.mockReturnValue(of([]));

      // Act & Assert
      return new Promise<void>((resolve) => {
        facade.getPsetDefinitions(connectFileIds).subscribe(response => {
          expect(response.isSuccess).toBe(true);
          expect(response.psetDefinitions).toEqual([]);
          expect(quantityTakeoffServiceMock.getPsetDefinitions).toHaveBeenCalledWith(connectFileIds);
          resolve();
        });
      });
    });
  });

});

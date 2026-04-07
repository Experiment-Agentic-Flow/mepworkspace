import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffManagerFacade } from './quantity-takeoff-manager.facade';
import * as QuantityTakeoffManagerSelector from './quantity-takeoff-manager.selectors';
import {
  ArchitecturalItemTypes,
  OriginType,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { ChangeSetUpdateRequest } from '../../models/change-set-details';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';
import { ConnectFileItem } from '../../models/connect-file-data.interface';

describe('QuantityTakeoffManagerFacade', () => {
  let actions$: ReplaySubject<any>;
  let facade: QuantityTakeoffManagerFacade;
  let quantityTakeoffServiceMock: jest.Mocked<QuantityTakeoffService>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    quantityTakeoffServiceMock = {
      getActiveProperties: jest.fn().mockReturnValue(of([])),
    } as unknown as jest.Mocked<QuantityTakeoffService>;
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        QuantityTakeoffManagerFacade,
        provideMockStore({}),
        provideMockActions(() => actions$),
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('selectedRows$', () => {
    it('should provide the selected rows from state', () => {
      const expectedResult = [
        {
          id: '1',
          itemDescription: 'item',
          itemType: ArchitecturalItemTypes.objectType,
        } as QuantityTakeoffItem,
      ];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffManagerSelector.getSelectedRows, expectedResult);

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      let actualResult;
      subject.selectedRows$.subscribe((rows) => (actualResult = rows));

      expect(actualResult).toEqual(expectedResult);
    });
  });

  describe('selectedRows (signal)', () => {
    it('should provide the selected rows as a signal from state', () => {
      const expectedResult = [
        {
          id: '1',
          itemDescription: 'item',
          itemType: ArchitecturalItemTypes.objectType,
        } as QuantityTakeoffItem,
      ];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffManagerSelector.getSelectedRows, expectedResult);
      storeMock.refreshState();

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      expect(subject.selectedRows()).toEqual(expectedResult);
    });
  });

  describe('loadTakeoffManager', () => {
    it('should dispatch loadTakeoffManager action', () => {
      const parentId = 'parent-id-1';
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.loadTakeoffManager(parentId);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.loadTakeoffManager({ parentId }));
    });
  });

  describe('takeoffManagerLoadedSuccess', () => {
    it('should dispatch takeoffManagerLoadedSuccess action', () => {
      const parentId = 'parent-id-1';
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.takeoffManagerLoadedSuccess(parentId);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.takeoffManagerLoadedSuccess({ parentId }));
    });
  });

  describe('deleteTakeoffEntry', () => {
    it('should dispatch deleteTakeoffEntry action with itemToDelete and parentToUpdate', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const itemToDelete = {
        id: 'item-1',
        estimateId: 'est1',
        origin: OriginType.manual,
      } as ConnectFileItem;
      const parentToUpdate = {
        id: 'parent-1',
        estimateId: 'est1',
      } as ConnectFileItem;

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.deleteTakeoffEntry(itemToDelete, parentToUpdate);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.deleteTakeoffEntry({ itemToDelete, parentToUpdate })
      );
    });

    it('should dispatch deleteTakeoffEntry action with itemToDelete and no parent', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const itemToDelete = {
        id: 'item-1',
        estimateId: 'est1',
        origin: OriginType.model3D,
      } as ConnectFileItem;

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.deleteTakeoffEntry(itemToDelete);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.deleteTakeoffEntry({ itemToDelete, parentToUpdate: undefined })
      );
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

  describe('resetProperty', () => {
    it('should dispatch resetProperty action with propertyResetRequest', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const cellData = {
        column: { name: 'count' },
        data: {
          id: '1',
          count: {
            value: '10',
            originalValue: '5',
            isManuallyEdited: true,
          },
        },
      } as any;

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.resetProperty(cellData);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.resetProperty({ propertyResetRequest: cellData })
      );
    });
  });

  describe('removePropertyChangeset', () => {
    it('should dispatch removePropertyChangeset action with removePropertyChangesetRequest', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const removePropertyChangesetRequest: ChangeSetUpdateRequest = {
        id: '1',
        estimateId: 'est1',
        changeset: {
          fieldName: 'count',
          value: null,
        },
      };

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.removePropertyChangeset(removePropertyChangesetRequest);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.removePropertyChangeset({ removePropertyChangesetRequest })
      );
    });
  });

  describe('resetIsTakeoffItemDeleted', () => {
    it('should dispatch resetIsTakeoffItemDeleted action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.resetIsTakeoffItemDeleted();

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.resetIsTakeoffItemDeleted()
      );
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

  describe('setShow3DViewer', () => {
    it('should dispatch setShow3DViewer action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const value = true;

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.set3DView(value);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.set3DView({ value }));
    });
  });

  describe('downloadConnectModelsData', () => {
    it('should dispatch downloadConnectModels action with jobModelsList', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
        } as Model3D,
        {
          id: 'model2',
          connectFileId: 'connect2',
          fileDownloadUrl: 'url2',
        } as Model3D,
      ];

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.downloadConnectModelsData(jobModelsList);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.downloadConnectModels({ jobModelsList }));
    });
  });

  describe('processModelUpdates', () => {
    it('should dispatch processModelUpdates action with jobModelsList', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
          connectFileId: 'connect1',
          fileDownloadUrl: 'url1',
        } as Model3D,
        {
          id: 'model2',
          connectFileId: 'connect2',
          fileDownloadUrl: 'url2',
        } as Model3D,
      ];

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.processModelUpdates(jobModelsList);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.processModelUpdates({ jobModelsList }));
    });
  });

  describe('publishTakeoffData', () => {
    it('should dispatch publishTakeoffData action with takeoffDataPublishRequest', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const takeoffDataPublishRequest = { estimateId: 'est1', activeColumns: ['col1', 'col2'] };

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.publishTakeoffData(takeoffDataPublishRequest);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.publishTakeoffData({ takeoffDataPublishRequest })
      );
    });

    it('publishTakeoffDataResponse$ should emit isSuccess true on publishTakeoffDataSuccess', (done) => {
      const facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.publishTakeoffDataSuccess({ result: true });
      actions$.next(action);
      facade.publishTakeoffDataResponse$.subscribe((result) => {
        expect(result).toEqual({ isSuccess: true });
        done();
      });
    });

    it('publishTakeoffDataResponse$ should emit isSuccess false on publishTakeoffDataFailure', (done) => {
      const facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.publishTakeoffDataFailure({ error: new Error('fail') });
      actions$.next(action);
      facade.publishTakeoffDataResponse$.subscribe((result) => {
        expect(result).toEqual({ isSuccess: false });
        done();
      });
    });
  });

  describe('FieldsToProject', () => {
    it('should dispatch setFieldsToProject action with the fields data', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const fields = ['count', 'length', 'area'];

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.setFieldsToProject(fields);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.setFieldsToProject({ value: fields }));
    });
  });

  describe('createTakeoffItem', () => {
    it('should dispatch addTakeoffEntry action with provided data', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const manualTakeoffEntries = [
        {
          id: 'mock-guid-123',
          itemDescription: 'Test Item',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 2 },
          estimateId: 'mock-estimate-id',
        },
        {
          id: 'mock-guid-456',
          itemDescription: 'Test Item (1)',
          parentId: 'mock-guid-123',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 2 },
          estimateId: 'mock-estimate-id',
        },
      ];

      const facade = TestBed.inject(QuantityTakeoffManagerFacade);

      // Act
      facade.addTakeoffEntry(manualTakeoffEntries);

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.addTakeoffEntry({ manualTakeoffEntries }));
    });
  });

  describe('createTakeoffItemResponse$', () => {
    it('should emit true when addTakeoffEntrySuccess action is dispatched', (done) => {
      // Arrange
      facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.addTakeoffEntrySuccess({
        result: true,
      });

      // Act & Assert
      facade.addTakeoffEntryResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: true });
        done();
      });

      // Dispatch the action
      actions$.next(action);
    });

    it('should emit false when addTakeoffEntryFailure action is dispatched', (done) => {
      // Arrange
      facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.addTakeoffEntryFailure({
        error: new Error('Failed to create takeoff item'),
      });

      // Act & Assert
      facade.addTakeoffEntryResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: false });
        done();
      });

      // Dispatch the action
      actions$.next(action);
    });
  });

  describe('elementResetCompleted', () => {
    it('should dispatch elementResetCompleted action with the provided boolean value', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(QuantityTakeoffManagerFacade);

      // Act - Test with true value
      subject.elementResetCompleted();

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.elementResetCompleted());
    });
  });

  describe('isQuantityTakeoffLoading', () => {
    [true, false].forEach((expectedResult) => {
      it(`should return ${expectedResult} when quantity takeoff is ${expectedResult ? 'loading' : 'not loading'}`, () => {
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(QuantityTakeoffManagerSelector.getIsQuantityTakeoffLoading, expectedResult);

        const subject = TestBed.inject(QuantityTakeoffManagerFacade);
        const actualResult = subject.isQuantityTakeoffLoading();

        expect(actualResult).toEqual(expectedResult);
      });
    });
  });

  describe('createDeleteTakeoffEntrySignalRConnection', () => {
    it('should dispatch createDeleteTakeoffEntrySignalRConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.createDeleteTakeoffEntrySignalRConnection();

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.createDeleteTakeoffEntrySignalRConnection()
      );
    });
  });

  describe('disconnectDeleteTakeoffEntrySignalR', () => {
    it('should dispatch disconnectDeleteTakeoffEntrySignalR action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.disconnectDeleteTakeoffEntrySignalR();

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.disconnectDeleteTakeoffEntrySignalR()
      );
    });
  });

  describe('createSaveTakeoffWithAnnotationsSignalRConnection', () => {
    it('should dispatch createSaveTakeoffWithAnnotationsSignalRConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.createSaveTakeoffWithAnnotationsSignalRConnection();

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.createSaveTakeoffWithAnnotationsSignalRConnection()
      );
    });
  });

  describe('disconnectSaveTakeoffWithAnnotationsSignalR', () => {
    it('should dispatch disconnectSaveTakeoffWithAnnotationsSignalR action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.disconnectSaveTakeoffWithAnnotationsSignalR();

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.disconnectSaveTakeoffWithAnnotationsSignalR()
      );
    });
  });

  describe('updateTakeoffEntry', () => {
    it('should dispatch updateTakeoffEntry action with item, property, and no parent', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const itemToUpdate = {
        id: 'item-1',
        estimateId: 'est1',
        origin: OriginType.manual,
        count: { value: 3 },
      } as ConnectFileItem;
      const propertyName = 'count';

      const facade = TestBed.inject(QuantityTakeoffManagerFacade);

      // Act
      facade.updateTakeoffEntry(itemToUpdate, propertyName);

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate: undefined 
        })
      );
    });

    it('should dispatch updateTakeoffEntry action with item, property, and parent', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const itemToUpdate = {
        id: 'element-1',
        estimateId: 'est1',
        origin: OriginType.manual,
        parentId: 'parent-1',
        count: { value: 3 },
      } as ConnectFileItem;
      const parentToUpdate = {
        id: 'parent-1',
        estimateId: 'est1',
        count: { value: 10 },
      } as ConnectFileItem;
      const propertyName = 'count';

      const facade = TestBed.inject(QuantityTakeoffManagerFacade);

      // Act
      facade.updateTakeoffEntry(itemToUpdate, propertyName, parentToUpdate);

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.updateTakeoffEntry({ 
          itemToUpdate, 
          propertyName, 
          parentToUpdate 
        })
      );
    });
  });

  describe('updateTakeoffEntryResponse$', () => {
    it('should emit true when updateTakeoffEntrySuccess action is dispatched', (done) => {
      // Arrange
      facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.updateTakeoffEntrySuccess({
        result: true,
      });

      // Act & Assert
      facade.updateTakeoffEntryResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: true });
        done();
      });

      // Dispatch the action
      actions$.next(action);
    });

    it('should emit false when updateTakeoffEntryFailure action is dispatched', (done) => {
      // Arrange
      facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.updateTakeoffEntryFailure({
        error: new Error('Failed to update takeoff entry'),
      });

      // Act & Assert
      facade.updateTakeoffEntryResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: false });
        done();
      });

      // Dispatch the action
      actions$.next(action);
    });
  });

  describe('rowsSelected', () => {
      it('should dispatch rowsSelected action with items, parentId, and multiselectEnabled', () => {
        const storeMock = TestBed.inject(MockStore);
        const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
        const items: QuantityTakeoffItem[] = [
          {
            id: 'item-1',
            itemDescription: 'Item 1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
          } as QuantityTakeoffItem,
        ];
        const parentId = 'parent-1';
        const multiselectEnabled = true;

        const subject = TestBed.inject(QuantityTakeoffManagerFacade);
        subject.rowsSelected(items, parentId, multiselectEnabled);

        expect(dispatchSpy).toHaveBeenCalledWith(
          QuantityTakeoffManagerAction.rowsSelected({ items, parentId, multiselectEnabled })
        );
      });

      it('should dispatch rowsSelected action with empty items array', () => {
        const storeMock = TestBed.inject(MockStore);
        const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

        const subject = TestBed.inject(QuantityTakeoffManagerFacade);
        subject.rowsSelected([], null, false);

        expect(dispatchSpy).toHaveBeenCalledWith(
          QuantityTakeoffManagerAction.rowsSelected({ items: [], parentId: null, multiselectEnabled: false })
        );
      });
  });

  describe('clearRowsSelection', () => {
      it('should dispatch clearRowsSelection action', () => {
        const storeMock = TestBed.inject(MockStore);
        const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

        const subject = TestBed.inject(QuantityTakeoffManagerFacade);
        subject.clearRowsSelection();

        expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.clearRowsSelection());
      });
  });
});

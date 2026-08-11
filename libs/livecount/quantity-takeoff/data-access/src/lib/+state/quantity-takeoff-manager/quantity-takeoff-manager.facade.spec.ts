import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { QuantityTakeoffManagerFacade } from './quantity-takeoff-manager.facade';
import * as QuantityTakeoffManagerSelector from './quantity-takeoff-manager.selectors';
import { ArchitecturalItemTypes, OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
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

  describe('loadQuantityTakeoffData', () => {
    it('should dispatch loadQuantityTakeoffData action with jobModelsList', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
        } as Model3D,
        {
          id: 'model2',
        } as Model3D,
      ];

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.loadQuantityTakeoffData(jobModelsList);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.loadQuantityTakeoffData({ jobModelsList }));
    });
  });

  describe('processModelUpdates', () => {
    it('should dispatch processModelUpdates action with jobModelsList', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const jobModelsList: Model3D[] = [
        {
          id: 'model1',
        } as Model3D,
        {
          id: 'model2',
        } as Model3D,
      ];

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.processModelUpdates(jobModelsList);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.processModelUpdates({ jobModelsList }));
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

  describe('resetProperty$', () => {
    it('should emit when resetProperty action is dispatched via actions$', (done) => {
      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      const cellData = { fieldName: 'count', takeoffData: { id: '1' } } as any;
      const action = QuantityTakeoffManagerAction.resetProperty({ propertyResetRequest: cellData });

      subject.resetProperty$.subscribe((emitted) => {
        expect(emitted.type).toBe(action.type);
        done();
      });

      actions$.next(action);
    });
  });

  describe('resetPropertyResponse$', () => {
    it('should emit { isSuccess: true } on resetPropertySuccess', (done) => {
      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.resetPropertyResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: true });
        done();
      });
      actions$.next(QuantityTakeoffManagerAction.resetPropertySuccess());
    });

    it('should emit { isSuccess: false } on resetPropertyFailure', (done) => {
      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.resetPropertyResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: false });
        done();
      });
      actions$.next(QuantityTakeoffManagerAction.resetPropertyFailure({ error: new Error('fail') }));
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
          parentToUpdate: undefined,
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
          parentToUpdate,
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
    it('should dispatch rowsSelected action with items and parentId', () => {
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

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.rowsSelected(items, parentId);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.rowsSelected({ items, parentId }));
    });

    it('should dispatch rowsSelected action with empty items array', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.rowsSelected([], null);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.rowsSelected({ items: [], parentId: null })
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

  describe('deleteTakeoffEntries', () => {
    it('should dispatch deleteTakeoffEntries action with itemsToDelete and updatedParents', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const entriesToDelete: ConnectFileItem[] = [
        { id: 'item-1', estimateId: 'est1' } as ConnectFileItem,
        { id: 'item-2', estimateId: 'est1', parentId: 'item-1' } as ConnectFileItem,
      ];
      const updatedParents: ConnectFileItem[] = [{ id: 'parent-1', estimateId: 'est1' } as ConnectFileItem];

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.deleteTakeoffEntries(entriesToDelete, updatedParents);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffManagerAction.deleteTakeoffEntries({ entriesToDelete, updatedParents })
      );
    });
  });

  describe('deleteTakeoffEntriesResponse$', () => {
    it('should emit isSuccess true when deleteTakeoffEntriesSuccess action is dispatched', (done) => {
      facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.deleteTakeoffEntriesSuccess();

      facade.deleteTakeoffEntriesResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: true });
        done();
      });

      actions$.next(action);
    });

    it('should emit isSuccess false when deleteTakeoffEntriesFailure action is dispatched', (done) => {
      facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.deleteTakeoffEntriesFailure({
        error: new Error('Delete failed'),
      });

      facade.deleteTakeoffEntriesResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: false });
        done();
      });

      actions$.next(action);
    });
  });

  describe('handleDeleteTakeoffEntriesSignalRConnection', () => {
    describe('handleDeleteTakeoffEntriesSignalRSuccess', () => {
      it('should dispatch deleteTakeoffEntriesSignalRSuccess action with transactionId', () => {
        const storeMock = TestBed.inject(MockStore);
        const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
        const transactionId = 'txn-123';

        const subject = TestBed.inject(QuantityTakeoffManagerFacade);
        subject.handleDeleteTakeoffEntriesSignalRSuccess(transactionId);

        expect(dispatchSpy).toHaveBeenCalledWith(
          QuantityTakeoffManagerAction.deleteTakeoffEntriesSignalRSuccess({ transactionId })
        );
      });

      describe('handleDeleteTakeoffEntriesSignalRFailure', () => {
        it('should dispatch deleteTakeoffEntriesSignalRFailure action with error', () => {
          const storeMock = TestBed.inject(MockStore);
          const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
          const errorMessage = 'SignalR delete failed';

          const subject = TestBed.inject(QuantityTakeoffManagerFacade);
          subject.handleDeleteTakeoffEntriesSignalRFailure(errorMessage);

          expect(dispatchSpy).toHaveBeenCalledWith(
            QuantityTakeoffManagerAction.deleteTakeoffEntriesSignalRFailure({ error: new Error(errorMessage) })
          );
        });
      });
    });
  });

  describe('handleSaveTakeoffWithAnnotationsSignalRConnection', () => {
    describe('handleSaveTakeoffWithAnnotationsSignalRSuccess', () => {
      it('should dispatch saveTakeoffWithAnnotationsSignalRSuccess action with takeoffEntryIds', () => {
        const storeMock = TestBed.inject(MockStore);
        const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
        const takeoffEntryIds = ['entry-1', 'entry-2', 'entry-3'];

        const subject = TestBed.inject(QuantityTakeoffManagerFacade);
        subject.handleSaveTakeoffWithAnnotationsSignalRSuccess(takeoffEntryIds);

        expect(dispatchSpy).toHaveBeenCalledWith(
          QuantityTakeoffManagerAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds })
        );
      });
    });

    describe('handleSaveTakeoffWithAnnotationsSignalRFailure', () => {
      it('should dispatch saveTakeoffWithAnnotationsSignalRFailure action with errorMessage', () => {
        const storeMock = TestBed.inject(MockStore);
        const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
        const errorMessage = 'SignalR save failed';

        const subject = TestBed.inject(QuantityTakeoffManagerFacade);
        subject.handleSaveTakeoffWithAnnotationsSignalRFailure(errorMessage);

        expect(dispatchSpy).toHaveBeenCalledWith(
          QuantityTakeoffManagerAction.saveTakeoffWithAnnotationsSignalRFailure({ errorMessage })
        );
      });
    });
  });

  describe('mergeTakeoffItems', () => {
    it('should dispatch mergeTakeoffItems action with the given payload', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const payload = {
        description: 'Parent 1',
        itemType: 'wall',
      } as const;

      const subject = TestBed.inject(QuantityTakeoffManagerFacade);
      subject.mergeTakeoffItems(payload);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffManagerAction.mergeTakeoffItems({ payload }));
    });
  });

  describe('mergeTakeoffItemsResponse$', () => {
    it('should emit isSuccess true when mergeTakeoffItemsSuccess action is dispatched', (done) => {
      facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.mergeTakeoffItemsSuccess({
        mergedItem: { id: 'merged-1', estimateId: 'est1' } as any,
      });

      facade.mergeTakeoffItemsResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: true });
        done();
      });

      actions$.next(action);
    });

    it('should emit isSuccess false when mergeTakeoffItemsFailure action is dispatched', (done) => {
      facade = TestBed.inject(QuantityTakeoffManagerFacade);
      const action = QuantityTakeoffManagerAction.mergeTakeoffItemsFailure({
        error: new Error('Merge failed'),
      });

      facade.mergeTakeoffItemsResponse$.subscribe((response) => {
        expect(response).toEqual({ isSuccess: false });
        done();
      });

      actions$.next(action);
    });
  });
});

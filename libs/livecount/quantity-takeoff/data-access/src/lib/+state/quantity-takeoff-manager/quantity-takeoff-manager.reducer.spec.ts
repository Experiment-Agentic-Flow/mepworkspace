import {
  QuantityTakeoffManagerState,
  initialTakeoffManagerState,
  quantityTakeoffManagerReducer,
} from './quantity-takeoff-manager.reducer';
import { cloneDeep } from 'lodash';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import {
  ArchitecturalItemTypes,
  OriginType,
  PropertyResetRequest,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';
import { ConnectFileItem } from '../../models/connect-file-data.interface';

describe('QuantityTakeoffItemDetailReducer', () => {
  let state: QuantityTakeoffManagerState;

  beforeEach(() => {
    state = cloneDeep(initialTakeoffManagerState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = quantityTakeoffManagerReducer(state, action);
      expect(result).toBe(state);
    });
  });

  describe('rowsSelected', () => {
    it('should replace selectedRows when multiselectEnabled is false', () => {
      const existing = { id: '0', parentId: null } as QuantityTakeoffItem;
      const newRow = { id: '1', itemDescription: 'item', itemType: ArchitecturalItemTypes.objectType, parentId: null } as QuantityTakeoffItem;
      state.selectedRows = [existing];

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.rowsSelected({ items: [newRow], parentId: null, multiselectEnabled: false })
      );

      expect(result.selectedRows).toEqual([newRow]);
    });

    it('should merge selectedRows filtering by parentId when multiselectEnabled is true', () => {
      const existingOtherParent = { id: '0', parentId: 'other-parent' } as QuantityTakeoffItem;
      const newRow = { id: '1', parentId: null } as QuantityTakeoffItem;
      state.selectedRows = [existingOtherParent];

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.rowsSelected({ items: [newRow], parentId: null, multiselectEnabled: true })
      );

      expect(result.selectedRows).toEqual([existingOtherParent, newRow]);
    });
  });

  describe('clearRowsSelection', () => {
    it('should clear selectedRows and objects3DIdentifiers', () => {
      const row = { id: '1' } as QuantityTakeoffItem;
      state.selectedRows = [row];
      state.objects3DIdentifiers = [{ referenceId: 'ref-1', modelIndices: [1] }];

      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearRowsSelection());

      expect(result.selectedRows).toEqual([]);
      expect(result.objects3DIdentifiers).toEqual([]);
    });
  });

  describe('deleteTakeoffEntry', () => {
    it('should set isQuantityTakeoffLoading to true on deleteTakeoffEntry', () => {
      state.isQuantityTakeoffLoading = false;
      const itemToDelete = {
        id: 'test-id',
        estimateId: 'est-1',
        origin: OriginType.manual,
      } as ConnectFileItem;
      const parentToUpdate = {} as ConnectFileItem;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.deleteTakeoffEntry({ itemToDelete, parentToUpdate })
      );

      expect(result.isQuantityTakeoffLoading).toBe(true);
    });

    it('should set isTakeoffItemDeleted true on takeoffEntryDeleteSuccess', () => {
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.takeoffEntryDeleteSuccess());

      expect(result.isTakeoffItemDeleted).toBe(true);
    });

    it('should set isQuantityTakeoffLoading to false on takeoffEntryDeleteSuccess', () => {
      state.isQuantityTakeoffLoading = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.takeoffEntryDeleteSuccess());

      expect(result.isQuantityTakeoffLoading).toBe(false);
    });

    it('should set isTakeoffItemDeleted false on takeoffEntryDeleteFailure', () => {
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.takeoffEntryDeleteFailure({ error: new Error('test') })
      );

      expect(result.isTakeoffItemDeleted).toBe(false);
    });

    it('should set isQuantityTakeoffLoading to false on takeoffEntryDeleteFailure', () => {
      state.isQuantityTakeoffLoading = true;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.takeoffEntryDeleteFailure({ error: new Error('test') })
      );

      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });

  describe('setCurrentGridState', () => {
    it('should set current grid state', () => {
      const gridState = { selectedRowKeys: [] };
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setCurrentGridState({ gridState })
      );

      expect(result.currentGridState).toEqual(gridState);
    });
  });

  describe('setGridEdited', () => {
    it('should set grid edited', () => {
      const edited = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.setGridEdited({ edited }));

      expect(result.isGridEdited).toBe(edited);
    });
  });

  describe('set3DObjectsToHighlight', () => {
    it('should set 3D object identifiers', () => {
      const identifiers: Objects3DIdentifier[] = [
        { referenceId: 'test-reference-id', modelIndices: [1, 2, 3] },
      ];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setObjects3DIdentifiers({ identifiers })
      );

      expect(result.objects3DIdentifiers).toEqual(identifiers);
    });
  });

  describe('clear3DObjectsToHighlight', () => {
    it('should clear 3D object identifiers', () => {
      state.objects3DIdentifiers = [{ referenceId: 'ref-1', modelIndices: [1] }];
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearObjects3DIdentifiers());

      expect(result.objects3DIdentifiers).toEqual([]);
    });
  });

  describe('resetProperty', () => {
    it('should set the reset property cell data for element reset (with parentId)', () => {
      const cellData = {
        fieldName: 'field-name-1',
        takeoffData: {
          id: '1',
          count: {
            value: '10',
            originalValue: '5',
            isManuallyEdited: true,
          },
        },
      } as PropertyResetRequest;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.resetProperty({ propertyResetRequest: cellData })
      );

      expect(result.propertyCellDataToReset).toEqual(cellData);
      expect(result.isPropertyChangesetRemoved).toBeUndefined();
      expect(result.isElementResetting).toBe(false);
    });
  });

  describe('setPropertyChangesetRemovalSuccess', () => {
    it('should update property reset status to true', () => {
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setPropertyChangesetRemovalSuccess()
      );
      expect(result.isPropertyChangesetRemoved).toBe(true);
    });
  });

  describe('setPropertyChangesetRemovalFailure', () => {
    it('should update property reset status to false', () => {
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setPropertyChangesetRemovalFailure({ error: 'test error' })
      );
      expect(result.isPropertyChangesetRemoved).toBe(false);
    });
  });

  describe('drawingSelection', () => {
    it('should set drawing selected', () => {
      const drawingSelected = true;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setDrawingSelected({ drawingSelected })
      );
      expect(result.isDrawingSelected).toBe(drawingSelected);
    });
    it('should clear drawing selected', () => {
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearDrawingSelected());
      expect(result.isDrawingSelected).toBe(false);
    });
  });

  describe('resetIsTakeoffItemDeleted', () => {
    it('should reset isTakeoffItemDeleted', () => {
      state.isTakeoffItemDeleted = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.resetIsTakeoffItemDeleted());
      expect(result.isTakeoffItemDeleted).toBeUndefined();
    });
  });

  describe('set3DView', () => {
    it('should set 3D viewer', () => {
      const value = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.set3DView({ value }));

      expect(result.show3DView).toBe(value);
    });
  });

  describe('downloadConnectModels', () => {
    it('should set connectModelsDataProcessed to false on downloadConnectModels', () => {
      state.connectModelsDataProcessed = true;
      const jobModelsList = [{ id: 'model1', connectFileId: 'connect1' }] as Model3D[];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.downloadConnectModels({ jobModelsList })
      );
      expect(result.connectModelsDataProcessed).toBe(false);
    });

    it('should set isQuantityTakeoffLoading to true on downloadConnectModels', () => {
      state.isQuantityTakeoffLoading = false;
      const jobModelsList = [{ id: 'model1', connectFileId: 'connect1' }] as Model3D[];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.downloadConnectModels({ jobModelsList })
      );
      expect(result.isQuantityTakeoffLoading).toBe(true);
    });
  });

  describe('downloadConnectModelsFailure', () => {
    it('should set isQuantityTakeoffLoading to false on downloadConnectModelsFailure', () => {
      state.isQuantityTakeoffLoading = true;
      const error = new Error('Download failed');
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.downloadConnectModelsFailure({ error })
      );
      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });

  describe('processConnectModelsDataSuccess', () => {
    it('should set connectModelsDataProcessed to true on processConnectModelsDataSuccess', () => {
      state.connectModelsDataProcessed = false;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.processConnectModelsDataSuccess({ result: true })
      );
      expect(result.connectModelsDataProcessed).toBe(true);
    });

    it('should set isQuantityTakeoffLoading to false on processConnectModelsDataSuccess', () => {
      state.isQuantityTakeoffLoading = true;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.processConnectModelsDataSuccess({ result: true })
      );
      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });

  describe('processConnectModelsDataFailure', () => {
    it('should set connectModelsDataProcessed to false on processConnectModelsDataFailure', () => {
      state.connectModelsDataProcessed = true;
      const error = new Error('Processing failed');
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.processConnectModelsDataFailure({ error })
      );
      expect(result.connectModelsDataProcessed).toBe(false);
    });

    it('should set isQuantityTakeoffLoading to false on processConnectModelsDataFailure', () => {
      state.isQuantityTakeoffLoading = true;
      const error = new Error('Processing failed');
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.processConnectModelsDataFailure({ error })
      );
      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });

  describe('processModelUpdates', () => {
    it('should set connectModelsDataProcessed to false on processModelUpdates', () => {
      state.connectModelsDataProcessed = true;
      const jobModelsList = [{ id: 'model1', connectFileId: 'connect1' }] as Model3D[];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.processModelUpdates({ jobModelsList })
      );
      expect(result.connectModelsDataProcessed).toBe(false);
    });
  });

  describe('elementResetCompleted', () => {
    it('should set isElementResetting to false', () => {
      state.isElementResetting = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.elementResetCompleted());
      expect(result.isElementResetting).toBe(false);
    });
  });

  describe('setFieldsToProject', () => {
    it('should set FieldsToProject to value on setFieldsToProject Action', () => {
      state.fieldsToProject = undefined;
      const fields = ['count', 'length', 'area'];

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setFieldsToProject({ value: fields })
      );
      expect(result.fieldsToProject).toEqual(fields);
    });
  });
});

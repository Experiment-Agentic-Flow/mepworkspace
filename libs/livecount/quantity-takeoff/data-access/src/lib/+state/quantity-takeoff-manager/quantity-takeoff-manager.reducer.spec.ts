import {
  QuantityTakeoffManagerState,
  initialTakeoffManagerState,
  quantityTakeoffManagerReducer,
} from './quantity-takeoff-manager.reducer';
import { cloneDeep } from 'lodash';
import * as quantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import * as mergePropertiesAction from '../merge-properties/merge-properties.actions';
import {
  ArchitecturalItemTypes,
  OriginType,
  PropertyResetRequest,
  QuantityTakeoffItem,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';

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
    it('should replace selectedRows for the active parent bucket', () => {
      const existingOtherParent = { id: '0', parentId: 'other-parent' } as QuantityTakeoffItem;
      const newRow = {
        id: '1',
        parentId: null,
        itemDescription: 'item',
        itemType: ArchitecturalItemTypes.objectType,
      } as QuantityTakeoffItem;
      const existingSameBucket = { id: '2', parentId: null } as QuantityTakeoffItem;
      state.selectedRows = [existingOtherParent, existingSameBucket];

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.rowsSelected({ items: [newRow], parentId: null })
      );

      expect(result.selectedRows).toEqual([existingOtherParent, newRow]);
    });

    it('should merge selectedRows filtering by parentId', () => {
      const existingOtherParent = { id: '0', parentId: 'other-parent' } as QuantityTakeoffItem;
      const newRow = { id: '1', parentId: undefined } as QuantityTakeoffItem;
      state.selectedRows = [existingOtherParent];

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.rowsSelected({ items: [newRow], parentId: null })
      );

      expect(result.selectedRows).toEqual([existingOtherParent, newRow]);
    });

    it('should replace an existing row whose parentId is undefined when the new bucket key is null (e.g. manually added items)', () => {
      const existingManualItem = { id: '1', parentId: undefined, origin: OriginType.manual } as QuantityTakeoffItem;
      const updatedManualItem = { id: '1', parentId: undefined, origin: OriginType.manual } as QuantityTakeoffItem;
      state.selectedRows = [existingManualItem];

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.rowsSelected({ items: [updatedManualItem], parentId: null })
      );

      expect(result.selectedRows).toEqual([updatedManualItem]);
    });
  });

  describe('clearRowsSelection', () => {
    it('should clear selectedRows and objects3DIdentifiers', () => {
      const row = { id: '1' } as QuantityTakeoffItem;
      state.selectedRows = [row];
      state.objects3DIdentifiers = [{ connectFileId: 'ref-1', modelIndices: [1] }];

      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearRowsSelection());

      expect(result.selectedRows).toEqual([]);
      expect(result.objects3DIdentifiers).toEqual([]);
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

  describe('set3DObjectsToHighlight', () => {
    it('should set 3D object identifiers', () => {
      const identifiers: Objects3DIdentifier[] = [{ connectFileId: 'test-reference-id', modelIndices: [1, 2, 3] }];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.setObjects3DIdentifiers({ identifiers })
      );

      expect(result.objects3DIdentifiers).toEqual(identifiers);
    });
  });

  describe('clear3DObjectsToHighlight', () => {
    it('should clear 3D object identifiers', () => {
      state.objects3DIdentifiers = [{ connectFileId: 'ref-1', modelIndices: [1] }];
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.clearObjects3DIdentifiers());

      expect(result.objects3DIdentifiers).toEqual([]);
    });
  });

  describe('resetProperty', () => {
    it('should not change any derived state (reset lifecycle is owned by the effect)', () => {
      const cellData = {
        fieldName: 'field-name-1',
        takeoffData: { id: '1', count: { value: '10', originalValue: '5', isManuallyEdited: true } },
      } as PropertyResetRequest;
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.resetProperty({ propertyResetRequest: cellData })
      );
      expect(result).toEqual(state);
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

  describe('set3DView', () => {
    it('should set 3D viewer', () => {
      const value = true;
      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.set3DView({ value }));

      expect(result.show3DView).toBe(value);
    });
  });

  describe('loadQuantityTakeoffData', () => {
    it('should set connectModelsDataProcessed to false on loadQuantityTakeoffData', () => {
      state.connectModelsDataProcessed = true;
      const jobModelsList = [{ id: 'model1' }] as Model3D[];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.loadQuantityTakeoffData({ jobModelsList })
      );
      expect(result.connectModelsDataProcessed).toBe(false);
    });

    it('should set isQuantityTakeoffLoading to true on loadQuantityTakeoffData', () => {
      state.isQuantityTakeoffLoading = false;
      const jobModelsList = [{ id: 'model1' }] as Model3D[];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.loadQuantityTakeoffData({ jobModelsList })
      );
      expect(result.isQuantityTakeoffLoading).toBe(true);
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
      const jobModelsList = [{ id: 'model1' }] as Model3D[];
      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.processModelUpdates({ jobModelsList })
      );
      expect(result.connectModelsDataProcessed).toBe(false);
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

  describe('deleteTakeoffEntries', () => {
    it('should set isQuantityTakeoffLoading to true', () => {
      state.isQuantityTakeoffLoading = false;
      const entriesToDelete = [{ id: 'item-1' }] as any[];
      const updatedParents = [] as any[];

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.deleteTakeoffEntries({ entriesToDelete, updatedParents })
      );

      expect(result.isQuantityTakeoffLoading).toBe(true);
    });
  });

  describe('deleteTakeoffEntriesSuccess', () => {
    it('should set isQuantityTakeoffLoading to false', () => {
      state.isQuantityTakeoffLoading = true;

      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.deleteTakeoffEntriesSuccess());

      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });

  describe('deleteTakeoffEntriesFailure', () => {
    it('should set isQuantityTakeoffLoading to false', () => {
      state.isQuantityTakeoffLoading = true;
      const error = new Error('Delete failed');

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.deleteTakeoffEntriesFailure({ error })
      );

      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });

  describe('checkMergePropertyConflicts', () => {
    it('should set isQuantityTakeoffLoading to true', () => {
      state.isQuantityTakeoffLoading = false;

      const result = quantityTakeoffManagerReducer(
        state,
        mergePropertiesAction.checkMergePropertyConflicts({ sources: [] })
      );

      expect(result.isQuantityTakeoffLoading).toBe(true);
    });
  });

  describe('checkMergePropertyConflictsSuccess', () => {
    it('should set isQuantityTakeoffLoading to false', () => {
      state.isQuantityTakeoffLoading = true;

      const result = quantityTakeoffManagerReducer(
        state,
        mergePropertiesAction.checkMergePropertyConflictsSuccess({ hasConflict: true })
      );

      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });

  describe('checkMergePropertyConflictsFailure', () => {
    it('should set isQuantityTakeoffLoading to false', () => {
      state.isQuantityTakeoffLoading = true;
      const error = new Error('Conflict check failed');

      const result = quantityTakeoffManagerReducer(
        state,
        mergePropertiesAction.checkMergePropertyConflictsFailure({ error })
      );

      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });

  describe('mergeTakeoffItems', () => {
    it('should set isQuantityTakeoffLoading to true', () => {
      state.isQuantityTakeoffLoading = false;
      const payload = { description: 'Merged Item', itemType: 'other' } as any;

      const result = quantityTakeoffManagerReducer(state, quantityTakeoffManagerAction.mergeTakeoffItems({ payload }));

      expect(result.isQuantityTakeoffLoading).toBe(true);
    });
  });

  describe('mergeTakeoffItemsSuccess', () => {
    it('should set isQuantityTakeoffLoading to false', () => {
      state.isQuantityTakeoffLoading = true;
      const mergedItem = { id: 'merged-1' } as any;

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.mergeTakeoffItemsSuccess({ mergedItem })
      );

      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });

  describe('mergeTakeoffItemsFailure', () => {
    it('should set isQuantityTakeoffLoading to false', () => {
      state.isQuantityTakeoffLoading = true;
      const error = new Error('Merge failed');

      const result = quantityTakeoffManagerReducer(
        state,
        quantityTakeoffManagerAction.mergeTakeoffItemsFailure({ error })
      );

      expect(result.isQuantityTakeoffLoading).toBe(false);
    });
  });
});

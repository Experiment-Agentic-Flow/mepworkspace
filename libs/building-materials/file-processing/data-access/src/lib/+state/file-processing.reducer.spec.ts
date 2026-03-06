import { Action } from '@ngrx/store';

import * as FileProcessingActions from './file-processing.actions';
import { FileProcessingEntity, UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';
import {
  FileProcessingState,
  initialFileProcessingState,
  fileProcessingReducer,
  fileProcessingAdapter,
} from './file-processing.reducer';

describe('FileProcessing Reducer', () => {
  const createFileProcessingEntity = (id: string, name = ''): FileProcessingEntity => ({
    id,
    name: name || `name-${id}`,
  });

  it('should return the initial state when state is undefined', () => {
    const action = {} as Action;
    const result = fileProcessingReducer(undefined, action);

    expect(result).toEqual(initialFileProcessingState);
    expect(result.loaded).toBe(false);
    expect(result.uploadFileStatus).toBeNull();
    expect(result.ids.length).toBe(0);
  });

  it('should return the previous state for an unknown action', () => {
    const action = {} as Action;
    const result = fileProcessingReducer(initialFileProcessingState, action);

    expect(result).toBe(initialFileProcessingState);
  });

  describe('loadFileProcessingSuccess', () => {
    it('should set loaded to true and populate entities', () => {
      const fileProcessing = [createFileProcessingEntity('PRODUCT-AAA'), createFileProcessingEntity('PRODUCT-ZZZ')];
      const action = FileProcessingActions.loadFileProcessingSuccess({ fileProcessing });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
      expect(result.entities['PRODUCT-AAA']).toEqual(fileProcessing[0]);
      expect(result.entities['PRODUCT-ZZZ']).toEqual(fileProcessing[1]);
    });

    it('should replace existing entities with new ones', () => {
      const existing = fileProcessingAdapter.setAll(
        [createFileProcessingEntity('OLD-001')],
        initialFileProcessingState
      );
      const fileProcessing = [createFileProcessingEntity('NEW-001')];
      const action = FileProcessingActions.loadFileProcessingSuccess({ fileProcessing });

      const result = fileProcessingReducer(existing, action);

      expect(result.ids).toEqual(['NEW-001']);
      expect(result.entities['OLD-001']).toBeUndefined();
    });
  });

  describe('loadFileProcessingFailure', () => {
    it('should set error and loaded to false', () => {
      const previousState: FileProcessingState = { ...initialFileProcessingState, loaded: true };
      const action = FileProcessingActions.loadFileProcessingFailure({ error: 'Test error message' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.loaded).toBe(false);
      expect(result.error).toBe('Test error message');
    });

    it('should preserve existing entities on failure', () => {
      const entity = createFileProcessingEntity('PRODUCT-AAA');
      const stateWithEntities = fileProcessingAdapter.setAll([entity], {
        ...initialFileProcessingState,
        loaded: true,
      });
      const action = FileProcessingActions.loadFileProcessingFailure({ error: 'Network error' });

      const result = fileProcessingReducer(stateWithEntities, action);

      expect(result.ids.length).toBe(1);
      expect(result.entities['PRODUCT-AAA']).toEqual(entity);
    });
  });

  describe('updateFileProcessingState', () => {
    it('should merge restored state into current state', () => {
      const fileProcessing = [createFileProcessingEntity('PRODUCT-AAA'), createFileProcessingEntity('PRODUCT-BBB')];
      const restoredState: FileProcessingState = {
        ids: ['PRODUCT-AAA', 'PRODUCT-BBB'],
        entities: {
          'PRODUCT-AAA': fileProcessing[0],
          'PRODUCT-BBB': fileProcessing[1],
        },
        loaded: true,
        selectedId: 'PRODUCT-AAA',
        uploadFileStatus: null,
      };
      const action = FileProcessingActions.updateFileProcessingState({ restoredState });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.loaded).toBe(true);
      expect(result.selectedId).toBe('PRODUCT-AAA');
      expect(result.ids.length).toBe(2);
    });

    it('should overwrite current state fields with restored state', () => {
      const previous: FileProcessingState = {
        ...initialFileProcessingState,
        loaded: true,
        error: 'old error',
        uploadFileStatus: UploadFileStatus.Failed,
      };
      const restoredState: FileProcessingState = {
        ...initialFileProcessingState,
        loaded: false,
        error: null,
        uploadFileStatus: UploadFileStatus.Done,
      };
      const action = FileProcessingActions.updateFileProcessingState({ restoredState });

      const result = fileProcessingReducer(previous, action);

      expect(result.loaded).toBe(false);
      expect(result.error).toBeNull();
      expect(result.uploadFileStatus).toBe(UploadFileStatus.Done);
    });
  });

  describe('resetState', () => {
    it('should return the initial state', () => {
      const previousState: FileProcessingState = fileProcessingAdapter.setAll(
        [createFileProcessingEntity('PRODUCT-AAA')],
        {
          ...initialFileProcessingState,
          loaded: true,
          selectedId: 'PRODUCT-AAA',
          error: 'Some error',
          uploadFileStatus: UploadFileStatus.Failed,
        }
      );
      const action = FileProcessingActions.resetState();

      const result = fileProcessingReducer(previousState, action);

      expect(result).toEqual(initialFileProcessingState);
      expect(result.loaded).toBe(false);
      expect(result.ids.length).toBe(0);
      expect(result.selectedId).toBeUndefined();
      expect(result.error).toBeUndefined();
      expect(result.uploadFileStatus).toBeNull();
    });
  });

  describe('uploadFile', () => {
    it('should set uploadFileStatus to Uploading', () => {
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const action = FileProcessingActions.uploadFile({ file });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.uploadFileStatus).toBe(UploadFileStatus.Uploading);
    });

    it('should not change other state properties', () => {
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const action = FileProcessingActions.uploadFile({ file });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.loaded).toBe(initialFileProcessingState.loaded);
      expect(result.ids).toEqual(initialFileProcessingState.ids);
    });
  });

  describe('uploadFileSuccess', () => {
    it('should set uploadFileStatus to Done', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        uploadFileStatus: UploadFileStatus.Uploading,
      };
      const action = FileProcessingActions.uploadFileSuccess({ response: { id: '1', status: 'Done' } });

      const result = fileProcessingReducer(previousState, action);

      expect(result.uploadFileStatus).toBe(UploadFileStatus.Done);
    });
  });

  describe('uploadFileFailure', () => {
    it('should set uploadFileStatus to Failed', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        uploadFileStatus: UploadFileStatus.Uploading,
      };
      const action = FileProcessingActions.uploadFileFailure({ error: 'Upload failed' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.uploadFileStatus).toBe(UploadFileStatus.Failed);
    });
  });

  describe('loadManufacturersSuccess', () => {
    it('should set manufacturers in state', () => {
      const manufacturers = [
        { id: '1', name: 'Acme' },
        { id: '2', name: 'Beta' },
      ];
      const action = FileProcessingActions.loadManufacturersSuccess({ manufacturers });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.manufacturers).toEqual(manufacturers);
    });
  });

  describe('loadManufacturersFailure', () => {
    it('should reset manufacturers to empty array and set error', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        manufacturers: [{ id: '1', name: 'Acme' }],
      };
      const action = FileProcessingActions.loadManufacturersFailure({ error: 'Load failed' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.manufacturers).toEqual([]);
      expect(result.error).toBe('Load failed');
    });
  });

  describe('saveFileMetadataSuccess', () => {
    it('should reset uploadFileStatus to null', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        uploadFileStatus: UploadFileStatus.Done,
      };
      const action = FileProcessingActions.saveFileMetadataSuccess({ response: { id: '1', status: 'Done' } });

      const result = fileProcessingReducer(previousState, action);

      expect(result.uploadFileStatus).toBeNull();
    });
  });

  describe('saveFileMetadataFailure', () => {
    it('should set error in state', () => {
      const action = FileProcessingActions.saveFileMetadataFailure({ error: 'Save failed' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.error).toBe('Save failed');
    });
  });
});

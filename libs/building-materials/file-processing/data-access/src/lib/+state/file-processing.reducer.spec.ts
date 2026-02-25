import { Action } from '@ngrx/store';

import * as FileProcessingActions from './file-processing.actions';
import { FileProcessingEntity } from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingState, initialFileProcessingState, fileProcessingReducer } from './file-processing.reducer';

describe('FileProcessing Reducer', () => {
  const createFileProcessingEntity = (id: string, name = ''): FileProcessingEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid FileProcessing actions', () => {
    it('loadFileProcessingSuccess should return the list of known FileProcessing', () => {
      const fileProcessing = [createFileProcessingEntity('PRODUCT-AAA'), createFileProcessingEntity('PRODUCT-zzz')];
      const action = FileProcessingActions.loadFileProcessingSuccess({ fileProcessing });

      const result: FileProcessingState = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });

    it('fileProcessingInit should set loaded to false and clear error', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        loaded: true,
        error: 'Previous error',
      };
      const action = FileProcessingActions.fileProcessingInit();

      const result: FileProcessingState = fileProcessingReducer(previousState, action);

      expect(result.loaded).toBe(false);
      expect(result.error).toBeNull();
    });

    it('loadFileProcessingFailure should set error and loaded to false', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        loaded: true,
      };
      const action = FileProcessingActions.loadFileProcessingFailure({ error: 'Test error message' });

      const result: FileProcessingState = fileProcessingReducer(previousState, action);

      expect(result.loaded).toBe(false);
      expect(result.error).toBe('Test error message');
    });

    it('updateFileProcessingState should merge restored state', () => {
      const fileProcessing = [createFileProcessingEntity('PRODUCT-AAA'), createFileProcessingEntity('PRODUCT-BBB')];
      const restoredState: FileProcessingState = {
        ids: ['PRODUCT-AAA', 'PRODUCT-BBB'],
        entities: {
          'PRODUCT-AAA': fileProcessing[0],
          'PRODUCT-BBB': fileProcessing[1],
        },
        loaded: true,
        selectedId: 'PRODUCT-AAA',
      };
      const action = FileProcessingActions.updateFileProcessingState({ restoredState });

      const result: FileProcessingState = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.loaded).toBe(true);
      expect(result.selectedId).toBe('PRODUCT-AAA');
      expect(result.ids.length).toBe(2);
    });

    it('resetState should return initial state', () => {
      const previousState: FileProcessingState = {
        ids: ['PRODUCT-AAA'],
        entities: {
          'PRODUCT-AAA': createFileProcessingEntity('PRODUCT-AAA'),
        },
        loaded: true,
        selectedId: 'PRODUCT-AAA',
        error: 'Some error',
      };
      const action = FileProcessingActions.resetState();

      const result: FileProcessingState = fileProcessingReducer(previousState, action);

      expect(result).toEqual(initialFileProcessingState);
      expect(result.loaded).toBe(false);
      expect(result.ids.length).toBe(0);
      expect(result.selectedId).toBeUndefined();
      expect(result.error).toBeUndefined();
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result).toBe(initialFileProcessingState);
    });
  });
});

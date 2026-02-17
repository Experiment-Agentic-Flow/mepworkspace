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
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result).toBe(initialFileProcessingState);
    });
  });
});

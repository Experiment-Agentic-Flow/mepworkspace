import { Action } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import { ImportItemsState, initialImportItemsState, importItemsReducer, clearFeatureState } from './import-items.reducer';

import cloneDeep from 'lodash/cloneDeep';

describe('Import Item Reduced', () => {
  let state: ImportItemsState;

  beforeEach(() => {
    state = cloneDeep(initialImportItemsState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = importItemsReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('fileSelected', () => {
    it('should set id when file selected for upload', () => {
      const file = new File([''], 'filename');
      const id = 'id-1';
      const result = importItemsReducer({ ...state }, ImportItemsActions.fileSelected({ file, id }));

      expect(result.selectedFile.id).toEqual(id);
    });

    it('should set file data when file selected for upload', () => {
      const file = new File([''], 'filename');
      const id = 'id-1';
      const result = importItemsReducer({ ...state }, ImportItemsActions.fileSelected({ file, id }));

      expect(result.selectedFile.file).toEqual(file);
    });

    it('should set file progress value to 0 when file selected for upload', () => {
      const file = new File([''], 'filename');
      const id = 'id-1';
      const result = importItemsReducer({ ...state }, ImportItemsActions.fileSelected({ file, id }));

      expect(result.selectedFile.progressValue).toEqual(0);
    });
  });

  describe('uploadFileInProgress', () => {
    it('should set file progress value when upload file in progress', () => {
      const result = importItemsReducer(
        { ...state, selectedFile: { file: new File([''], 'filename'), id: 'id-1', progressValue: 0 } },
        ImportItemsActions.uploadFileInProgress({ progressValue: '50' })
      );

      expect(result.selectedFile.progressValue).toEqual(50);
    });
  });

  describe('uploadFileCompleted', () => {
    it('should set file progress value to 100 when upload file is completed', () => {
      const result = importItemsReducer({ ...state, selectedFile: { file: new File([''], 'filename'), id: 'id-1', progressValue: 0 } }, ImportItemsActions.uploadFileCompleted());

      expect(result.selectedFile.progressValue).toEqual(100);
    });
  });

  describe('Metareducer clearFeatureState', () => {
    [
      ImportItemsActions.fileUploadCancelled
    ].forEach((clearAction) => {
      it(`should clear the state when clear state action ${clearAction.type} type is received`, () => {
        const populatedState = {
          selectedFile: { file: new File([''], 'filename'), id: 'id-1', progressValue: 0 }
        };
        const reducer = clearFeatureState(importItemsReducer);
        const reducedState = reducer(populatedState, clearAction);

        expect(reducedState).toEqual(state);
      });
    });

    it('should NOT clear the state when a regular action is received', () => {
      const populatedState = {
        selectedFile: { file: new File([''], 'filename'), id: 'id-1', progressValue: 0 }
      };

      const reducer = clearFeatureState(importItemsReducer);
      const reducedState = reducer(populatedState, { type: 'action' });

      expect(reducedState).toEqual(populatedState);
    });
  });
});

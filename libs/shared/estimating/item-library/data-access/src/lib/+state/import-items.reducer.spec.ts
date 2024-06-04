import { Action } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import { ImportItemsState, initialImportItemsState, importItemsReducer } from './import-items.reducer';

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

  describe('uploadFile', () => {
    it('should set id when upload file', () => {
      const file = new File([''], 'filename');
      const id = 'id-1';
      const result = importItemsReducer({ ...state }, ImportItemsActions.uploadFile({ file }));

      expect(result.selectedFile.id).toBeDefined();
    });

    it('should set file data when upload file', () => {
      const file = new File([''], 'filename');
      const id = 'id-1';
      const result = importItemsReducer({ ...state }, ImportItemsActions.uploadFile({ file }));

      expect(result.selectedFile.file).toEqual(file);
    });

    it('should set file progress value to 0 when upload file', () => {
      const file = new File([''], 'filename');
      const id = 'id-1';
      const result = importItemsReducer({ ...state }, ImportItemsActions.uploadFile({ file }));

      expect(result.selectedFile.progressValue).toEqual(0);
    });
  });

  describe('fileUploadInProgress', () => {
    it('should set file progress value when file upload in progress', () => {
      const result = importItemsReducer(
        { ...state, selectedFile: { file: new File([''], 'filename'), id: 'id-1', progressValue: 0 } },
        ImportItemsActions.fileUploadInProgress({ progressValue: '50' })
      );

      expect(result.selectedFile.progressValue).toEqual(50);
    });
  });

  describe('uploadFileCompleted', () => {
    it('should set file progress value to 100 when file upload is completed', () => {
      const result = importItemsReducer(
        { ...state, selectedFile: { file: new File([''], 'filename'), id: 'id-1', progressValue: 0 } },
        ImportItemsActions.fileUploadCompleted()
      );

      expect(result.selectedFile.progressValue).toEqual(100);
    });
  });

  describe('clearSelectedFile', () => {
    it('should clear selected file', () => {
      const result = importItemsReducer(
        { ...state, selectedFile: { file: new File([''], 'filename'), id: 'id-1', progressValue: 0 } },
        ImportItemsActions.clearSelectedFile()
      );

      expect(result.selectedFile).toBeUndefined();
    });
  });
});

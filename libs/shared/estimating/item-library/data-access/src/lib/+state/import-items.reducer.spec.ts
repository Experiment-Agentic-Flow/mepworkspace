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

  describe('startImport', () => {
    it('should set id when starting the import', () => {
      const file = new File([''], 'filename');
      const result = importItemsReducer({ ...state }, ImportItemsActions.startImport({ file }));

      expect(result.selectedFile.id).toBeDefined();
    });

    it('should set file data when starting the import', () => {
      const file = new File([''], 'filename');
      const result = importItemsReducer({ ...state }, ImportItemsActions.startImport({ file }));

      expect(result.selectedFile.file).toEqual(file);
    });

    it('should set file progress value to 0 when starting the import', () => {
      const file = new File([''], 'filename');
      const result = importItemsReducer({ ...state }, ImportItemsActions.startImport({ file }));

      expect(result.selectedFile.progressValue).toEqual(0);
    });

    it('should set file estimating time remaining value to undefined when starting the import', () => {
      const file = new File([''], 'filename');
      const result = importItemsReducer({ ...state }, ImportItemsActions.startImport({ file }));

      expect(result.selectedFile.estimatedTimeRemaining).toEqual(undefined);
    });
  });

  describe('fileUploadProgressChanged', () => {
    it('should set file progress value when file upload in progress', () => {
      const event = { loadedBytes: 50 };
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 0,
            estimatedTimeRemaining: undefined,
            uploadStartTime: new Date().getTime(),
          },
        },
        ImportItemsActions.fileUploadProgressChanged({ event, bytesTotal: 100 })
      );

      expect(result.selectedFile.progressValue).toEqual(50);
    });

    it('should set file estimated time remaining value when file upload in progress and upload start time is not set', () => {
      jest.spyOn(Date.prototype, 'getTime').mockImplementation(() => 10000000); // 10000 seconds
      const event = { loadedBytes: 50 };
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 0,
            estimatedTimeRemaining: undefined,
            uploadStartTime: undefined,
          },
        },
        ImportItemsActions.fileUploadProgressChanged({ event, bytesTotal: 100 })
      );

      expect(result.selectedFile.estimatedTimeRemaining).toEqual(0);
    });

    it('should set file estimated time remaining value when file upload in progress', () => {
      jest.spyOn(Date.prototype, 'getTime').mockImplementation(() => 10000000); // 10000 seconds
      const event = { loadedBytes: 50 };
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 0,
            estimatedTimeRemaining: undefined,
            uploadStartTime: new Date().getTime() - 100000, // 100 seconds
          },
        },
        ImportItemsActions.fileUploadProgressChanged({ event, bytesTotal: 100 })
      );

      expect(result.selectedFile.estimatedTimeRemaining).toEqual(2);
    });
  });

  describe('uploadFileCompleted', () => {
    it('should set file progress value to 100 when file upload is completed', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 0,
            estimatedTimeRemaining: undefined,
            uploadStartTime: new Date().getTime(),
          },
        },
        ImportItemsActions.fileUploadCompleted()
      );

      expect(result.selectedFile.progressValue).toEqual(100);
      expect(result.selectedFile.estimatedTimeRemaining).toEqual(0);
    });
  });

  describe('clearSelectedFile', () => {
    it('should clear selected file', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 0,
            estimatedTimeRemaining: undefined,
            uploadStartTime: new Date().getTime(),
          },
        },
        ImportItemsActions.clearSelectedFile()
      );

      expect(result.selectedFile).toBeUndefined();
    });
  });
});

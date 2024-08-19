import { Action } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import { ImportItemsState, initialImportItemsState, importItemsReducer } from './import-items.reducer';

import cloneDeep from 'lodash/cloneDeep';
import { ImportItemsStatus } from '../models/import-items-status.enum';
import { UploadFile } from '../models/upload-file.model';
import { Guid } from 'guid-typescript';

describe('Import Item Reduced', () => {
  let state: ImportItemsState;

  beforeEach(() => {
    state = cloneDeep(initialImportItemsState);
  });

  const createSelectedFile = (partialFile: Partial<UploadFile> = {}) => {
    return {
      file: new File([''], 'filename'),
      id: 'id-1',
      progressValue: 0,
      estimatedTimeRemaining: undefined,
      uploadStartTime: new Date().getTime(),
      importStatus: undefined,
      hasError: false,
      ...partialFile,
    };
  };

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

    it('should set file progress value to 1 when starting the import', () => {
      const file = new File([''], 'filename');
      const result = importItemsReducer({ ...state }, ImportItemsActions.startImport({ file }));

      expect(result.selectedFile.progressValue).toEqual(1);
    });

    it('should set file estimating time remaining value to undefined when starting the import', () => {
      const file = new File([''], 'filename');
      const result = importItemsReducer({ ...state }, ImportItemsActions.startImport({ file }));

      expect(result.selectedFile.estimatedTimeRemaining).toEqual(undefined);
    });
  });

  describe('awaitingFileUpload', () => {
    it('should set progress value to 3 when the upload URL has been generated', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            progressValue: 0,
          } as any,
        },
        ImportItemsActions.awaitingFileUpload()
      );

      expect(result.selectedFile.progressValue).toEqual(3);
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
            importStatus: undefined,
            hasError: false,
          },
        },
        ImportItemsActions.fileUploadProgressChanged({ loadedBytes: event.loadedBytes, bytesTotal: 100 })
      );

      expect(result.selectedFile.progressValue).toEqual(50);
    });

    it('should set file estimated time remaining value when file upload in progress', () => {
      const event = { loadedBytes: 50 };
      const selectedFile = createSelectedFile({
        uploadStartTime: new Date().getTime() - 100000, // 100 seconds
      });
      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.fileUploadProgressChanged({ loadedBytes: event.loadedBytes, bytesTotal: 100 })
      );

      expect(result.selectedFile.estimatedTimeRemaining).toEqual(10);
    });

    it('should ignore upload progress changes when the status has progressed past upload complete', () => {
      const event = { loadedBytes: 100 };
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 60,
            estimatedTimeRemaining: undefined,
            uploadStartTime: new Date().getTime(),
            importStatus: ImportItemsStatus.fileExtractionInProgress,
            hasError: false,
          },
        },
        ImportItemsActions.fileUploadProgressChanged({ loadedBytes: event.loadedBytes, bytesTotal: 100 })
      );

      expect(result.selectedFile.progressValue).toEqual(60);
    });
  });

  describe('fileUploadCompleted', () => {
    it('should set file progress value to 100 when file upload is completed', () => {
      const selectedFile = createSelectedFile();

      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.fileUploadCompleted()
      );

      expect(result.selectedFile.progressValue).toEqual(100);
      expect(result.selectedFile.estimatedTimeRemaining).toEqual(undefined);
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.fileUploadCompleted);
    });
  });

  describe('fileExtractionInProgress', () => {
    it('should set reset progress to 0 when processing stage of file extraction begins', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 0,
            estimatedTimeRemaining: undefined,
            uploadStartTime: new Date().getTime(),
            importStatus: undefined,
            hasError: false,
          },
        },
        ImportItemsActions.fileExtractionInProgress()
      );

      expect(result.selectedFile.progressValue).toEqual(0);
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.fileExtractionInProgress);
    });
  });

  describe('collectionExtracted', () => {
    it('should increase file progress value when collection extracted from file', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 0,
            estimatedTimeRemaining: undefined,
            uploadStartTime: new Date().getTime(),
            importStatus: undefined,
            hasError: false,
          },
        },
        ImportItemsActions.collectionExtracted()
      );

      expect(result.selectedFile.progressValue).toEqual(5);
    });
  });

  describe('fileExtractionCompleted', () => {
    it('should increase file progress value when file extraction completed', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 0,
            estimatedTimeRemaining: undefined,
            uploadStartTime: new Date().getTime(),
            importStatus: undefined,
            hasError: false,
          },
        },
        ImportItemsActions.fileExtractionCompleted()
      );

      expect(result.selectedFile.progressValue).toEqual(5);
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.fileExtractionCompleted);
    });
  });

  describe('dataMigrationInProgress', () => {
    it('should increase file progress value when data migration in progress', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 0,
            estimatedTimeRemaining: undefined,
            uploadStartTime: new Date().getTime(),
            importStatus: undefined,
            hasError: false,
          },
        },
        ImportItemsActions.dataMigrationInProgress()
      );

      expect(result.selectedFile.progressValue).toEqual(5);
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.dataMigrationInProgress);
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
            importStatus: undefined,
            hasError: false,
          },
        },
        ImportItemsActions.clearSelectedFile()
      );

      expect(result.selectedFile).toBeUndefined();
    });
  });

  describe('retryImport', () => {
    it('should reinitialize the selected file for import', () => {
      const selectedFile = createSelectedFile({
        id: Guid.create().toString(),
        hasError: true,
        progressValue: 3,
        uploadStartTime: 1720044815772,
      });

      const existingState = {
        ...state,
        selectedFile,
      };

      const result = importItemsReducer(existingState, ImportItemsActions.retryImport());

      expect(result.selectedFile).toEqual(
        expect.objectContaining({
          hasError: false,
          progressValue: 1,
          estimatedTimeRemaining: undefined,
        })
      );
      expect(result.selectedFile.id).not.toEqual(selectedFile.id);
      expect(result.selectedFile.id).toHaveLength(36);
      expect(result.selectedFile.uploadStartTime).toBeGreaterThan(selectedFile.uploadStartTime);
    });
  });

  describe('startImportFailed', () => {
    it('should mark the selected file as having an error', () => {
      const selectedFile = createSelectedFile();
      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.startImportFailed()
      );

      expect(result.selectedFile.hasError).toEqual(true);
    });
  });

  describe('importHubConnectionLost', () => {
    it('should mark the selected file as having an error when uploading', () => {
      const selectedFile = createSelectedFile();
      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.importHubConnectionLost()
      );

      expect(result.selectedFile.hasError).toEqual(true);
    });

    it('should NOT mark the selected file as having an error when processing', () => {
      const selectedFile = createSelectedFile({
        importStatus: ImportItemsStatus.collectionExtracted,
      });
      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.importHubConnectionLost()
      );

      expect(result.selectedFile.hasError).toEqual(false);
    });
  });

  describe('fileUploadFailed', () => {
    it('should mark the selected file as having an error', () => {
      const selectedFile = createSelectedFile();
      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.fileUploadFailed()
      );

      expect(result.selectedFile.hasError).toEqual(true);
    });
  });

  describe('fileExtractionFailed', () => {
    it('should update the file status', () => {
      const selectedFile = createSelectedFile();
      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.fileExtractionFailed()
      );

      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.fileExtractionFailed);
    });

    it('should mark the selected file as having an error', () => {
      const selectedFile = createSelectedFile();
      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.fileExtractionFailed()
      );

      expect(result.selectedFile.hasError).toEqual(true);
    });
  });

  describe('awaitingConfirmation', () => {
    it('should increase file progress value to 100 and update the status', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 50,
            importStatus: undefined,
          } as any,
        },
        ImportItemsActions.awaitingConfirmation()
      );

      expect(result.selectedFile.progressValue).toEqual(100);
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.awaitingConfirmation);
    });
  });

  describe('confirmImport', () => {
    it('should update the status to finalizing migration', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 50,
            importStatus: undefined,
          } as any,
        },
        ImportItemsActions.confirmImport()
      );
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.finalizingMigration);
    });
  });

  describe('finalizingMigration', () => {
    it('should update the status to finalizing migration', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 50,
            importStatus: undefined,
          } as any,
        },
        ImportItemsActions.finalizingMigration()
      );
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.finalizingMigration);
    });
  });

  describe('confirmImportFailed', () => {
    it('should update the status to finalizing migration failed', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 50,
            importStatus: undefined,
          } as any,
        },
        ImportItemsActions.confirmImportFailed()
      );
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.finalizingMigrationFailed);
    });
  });

  describe('finalizingMigrationFailed', () => {
    it('should update the status to finalizing migration failed', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 50,
            importStatus: undefined,
          } as any,
        },
        ImportItemsActions.finalizingMigrationFailed()
      );
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.finalizingMigrationFailed);
    });
  });

  describe('migrationFinalized', () => {
    it('should update the status to migration finalized', () => {
      const result = importItemsReducer(
        {
          ...state,
          selectedFile: {
            file: new File([''], 'filename'),
            id: 'id-1',
            progressValue: 50,
            importStatus: undefined,
          } as any,
        },
        ImportItemsActions.migrationFinalized()
      );
      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.migrationFinalized);
    });
  });

  describe('multiUserImportFailed', () => {
    it('should update the file status', () => {
      const selectedFile = createSelectedFile();
      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.multiUserImportFailed()
      );

      expect(result.selectedFile.importStatus).toEqual(ImportItemsStatus.multiUserImportFailed);
    });

    it('should mark the selected file as having an error', () => {
      const selectedFile = createSelectedFile();
      const result = importItemsReducer(
        {
          ...state,
          selectedFile,
        },
        ImportItemsActions.multiUserImportFailed()
      );

      expect(result.selectedFile.hasError).toEqual(true);
    });
  });
});

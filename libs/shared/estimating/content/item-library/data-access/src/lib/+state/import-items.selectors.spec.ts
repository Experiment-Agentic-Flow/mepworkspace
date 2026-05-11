import {
  IMPORT_ITEMS_FEATURE_KEY,
  ImportItemsPartialState,
  ImportItemsState,
  initialImportItemsState,
} from './import-items.reducer';

import { cloneDeep } from 'lodash';
import { getColumnMappings, getImportItemsState, getImportStatus, getSelectedFile } from './import-items.selectors';
import { ImportItemsStatus } from '../models/import-items-status.enum';

describe('Import Item Selectors', () => {
  let storeState: ImportItemsPartialState;
  let featureState: ImportItemsState;

  beforeEach(() => {
    featureState = cloneDeep(initialImportItemsState);
    storeState = { [IMPORT_ITEMS_FEATURE_KEY]: featureState };
  });

  describe('getImportItemsState', () => {
    it('should return the feature state', () => {
      const result = getImportItemsState(storeState);
      expect(result).toEqual(initialImportItemsState);
    });
  });

  describe('getSelectedFile', () => {
    it('should return the selected file', () => {
      const selectedFile = {
        id: 'id-1',
        file: new File([''], 'filename'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false,
      };
      featureState.selectedFile = selectedFile;
      const result = getSelectedFile(storeState);

      expect(result).toEqual(selectedFile);
    });
  });

  describe('getColumnMappings', () => {
    it('should return the column mappings', () => {
      const columnMappings = {
        column1: 'mapping1',
        column2: 'mapping2',
      };
      featureState.columnMappings = columnMappings;
      const result = getColumnMappings(storeState);

      expect(result).toEqual(columnMappings);
    });
  });

  describe('getImportStatus', () => {
    it('should return the import status for the selected file', () => {
      const selectedFile = {
        id: 'id-1',
        file: new File([''], 'filename'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false,
      };
      featureState.selectedFile = selectedFile;
      const result = getSelectedFile(storeState);

      expect(result).toEqual(selectedFile);
    });
  });

  describe('getImportStatus', () => {
    it('should return the import status for the selected file', () => {
      const selectedFile = {
        id: 'id-1',
        file: new File([''], 'filename'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: ImportItemsStatus.fileUploadCompleted,
        hasError: false,
      };
      featureState.selectedFile = selectedFile;
      const result = getImportStatus(storeState);

      expect(result).toEqual(ImportItemsStatus.fileUploadCompleted);
    });
  });
});

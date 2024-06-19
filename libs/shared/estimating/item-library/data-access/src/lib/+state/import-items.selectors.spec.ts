import {
  IMPORT_ITEMS_FEATURE_KEY,
  ImportItemsPartialState,
  ImportItemsState,
  initialImportItemsState,
} from './import-items.reducer';

import cloneDeep from 'lodash/cloneDeep';
import { getImportItemsState, getSelectedFile } from './import-items.selectors';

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
      };
      featureState.selectedFile = selectedFile;
      const result = getSelectedFile(storeState);

      expect(result).toEqual(selectedFile);
    });
  });
});

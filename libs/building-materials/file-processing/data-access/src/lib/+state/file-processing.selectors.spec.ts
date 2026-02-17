import { FileProcessingEntity } from '@hcworkspace/building-materials/file-processing/model';
import {
  fileProcessingAdapter,
  FileProcessingPartialState,
  initialFileProcessingState,
} from './file-processing.reducer';
import * as FileProcessingSelectors from './file-processing.selectors';

describe('FileProcessing Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getFileProcessingId = (it: FileProcessingEntity) => it.id;
  const createFileProcessingEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    }) as FileProcessingEntity;

  let state: FileProcessingPartialState;

  beforeEach(() => {
    state = {
      fileProcessing: fileProcessingAdapter.setAll(
        [
          createFileProcessingEntity('PRODUCT-AAA'),
          createFileProcessingEntity('PRODUCT-BBB'),
          createFileProcessingEntity('PRODUCT-CCC'),
        ],
        {
          ...initialFileProcessingState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('FileProcessing Selectors', () => {
    it('selectAllFileProcessing() should return the list of FileProcessing', () => {
      const results = FileProcessingSelectors.selectAllFileProcessing(state);
      const selId = getFileProcessingId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return the selected Entity', () => {
      const result = FileProcessingSelectors.selectEntity(state) as FileProcessingEntity;
      const selId = getFileProcessingId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('selectFileProcessingLoaded() should return the current "loaded" status', () => {
      const result = FileProcessingSelectors.selectFileProcessingLoaded(state);

      expect(result).toBe(true);
    });

    it('selectFileProcessingError() should return the current "error" state', () => {
      const result = FileProcessingSelectors.selectFileProcessingError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});

import { FileProcessingEntity, UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';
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

    it('selectFileProcessingEntities() should return the entities dictionary', () => {
      const result = FileProcessingSelectors.selectFileProcessingEntities(state);

      expect(result['PRODUCT-AAA']).toBeDefined();
      expect(result['PRODUCT-BBB']).toBeDefined();
      expect(result['PRODUCT-CCC']).toBeDefined();
      expect(result['PRODUCT-AAA']?.name).toBe('name-PRODUCT-AAA');
    });

    it('selectSelectedId() should return the selected ID', () => {
      const result = FileProcessingSelectors.selectSelectedId(state);

      expect(result).toBe('PRODUCT-BBB');
    });

    it('selectEntity() should return undefined when no entity is selected', () => {
      const stateWithoutSelection: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          selectedId: undefined,
        },
      };

      const result = FileProcessingSelectors.selectEntity(stateWithoutSelection);

      expect(result).toBeUndefined();
    });

    it('selectSelectedId() should return undefined when no entity is selected', () => {
      const stateWithoutSelection: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          selectedId: undefined,
        },
      };

      const result = FileProcessingSelectors.selectSelectedId(stateWithoutSelection);

      expect(result).toBeUndefined();
    });

    it('selectFileProcessingError() should return null when no error exists', () => {
      const stateWithoutError: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          error: null,
        },
      };

      const result = FileProcessingSelectors.selectFileProcessingError(stateWithoutError);

      expect(result).toBeNull();
    });

    it('selectUploadFileStatus() should return null when not set', () => {
      const stateWithNullStatus: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          uploadFileStatus: null,
        },
      };

      const result = FileProcessingSelectors.selectUploadFileStatus(stateWithNullStatus);

      expect(result).toBeNull();
    });

    it('selectUploadFileStatus() should return Uploading status', () => {
      const stateWithStatus: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          uploadFileStatus: UploadFileStatus.Uploading,
        },
      };

      const result = FileProcessingSelectors.selectUploadFileStatus(stateWithStatus);

      expect(result).toBe(UploadFileStatus.Uploading);
    });

    it('selectUploadFileStatus() should return Done status', () => {
      const stateWithStatus: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          uploadFileStatus: UploadFileStatus.Done,
        },
      };

      const result = FileProcessingSelectors.selectUploadFileStatus(stateWithStatus);

      expect(result).toBe(UploadFileStatus.Done);
    });

    it('selectUploadFileStatus() should return Failed status', () => {
      const stateWithStatus: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          uploadFileStatus: UploadFileStatus.Failed,
        },
      };

      const result = FileProcessingSelectors.selectUploadFileStatus(stateWithStatus);

      expect(result).toBe(UploadFileStatus.Failed);
    });

    it('selectManufacturers() should return empty array initially', () => {
      const stateWithNoManufacturers: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, manufacturers: [] },
      };

      const result = FileProcessingSelectors.selectManufacturers(stateWithNoManufacturers);

      expect(result).toEqual([]);
    });

    it('selectManufacturers() should return the manufacturers list', () => {
      const manufacturers = [
        { id: '1', name: 'Acme' },
        { id: '2', name: 'Beta' },
      ];
      const stateWithManufacturers: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, manufacturers },
      };

      const result = FileProcessingSelectors.selectManufacturers(stateWithManufacturers);

      expect(result).toEqual(manufacturers);
    });

    it('selectFileProcessingJobs() should return null when no jobs are loaded', () => {
      const stateWithNullJobs: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileProcessingJobs: null },
      };

      const result = FileProcessingSelectors.selectFileProcessingJobs(stateWithNullJobs);

      expect(result).toBeNull();
    });

    it('selectFileProcessingJobs() should return the jobs array when loaded', () => {
      const fileProcessingJobs = [{ id: '1' }, { id: '2' }] as any[];
      const stateWithJobs: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileProcessingJobs },
      };

      const result = FileProcessingSelectors.selectFileProcessingJobs(stateWithJobs);

      expect(result).toEqual(fileProcessingJobs);
    });
  });
});

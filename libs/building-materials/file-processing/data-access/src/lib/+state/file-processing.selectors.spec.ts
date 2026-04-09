import {
  FileProcessingEntity,
  TargetField,
  UploadFileStatus,
} from '@hcworkspace/building-materials/file-processing/model';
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

    it('selectUploadFileError() should return null when no error exists', () => {
      const stateWithNoError: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, uploadFileError: null },
      };

      const result = FileProcessingSelectors.selectUploadFileError(stateWithNoError);

      expect(result).toBeNull();
    });

    it('selectUploadFileError() should return the upload error message', () => {
      const stateWithError: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, uploadFileError: 'Upload failed' },
      };

      const result = FileProcessingSelectors.selectUploadFileError(stateWithError);

      expect(result).toBe('Upload failed');
    });

    it('selectUploadedFileId() should return null when not set', () => {
      const stateWithNullId: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, uploadedFileId: null },
      };

      const result = FileProcessingSelectors.selectUploadedFileId(stateWithNullId);

      expect(result).toBeNull();
    });

    it('selectUploadedFileId() should return the uploaded file id', () => {
      const stateWithId: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, uploadedFileId: 'file-abc-123' },
      };

      const result = FileProcessingSelectors.selectUploadedFileId(stateWithId);

      expect(result).toBe('file-abc-123');
    });

    it('selectTargetFields() should return empty array initially', () => {
      const stateWithNoFields: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, targetFields: [] },
      };

      const result = FileProcessingSelectors.selectTargetFields(stateWithNoFields);

      expect(result).toEqual([]);
    });

    it('selectTargetFields() should return the target fields', () => {
      const targetFields: TargetField[] = [
        { name: 'ProductName', dataType: 'string', required: true },
        { name: 'Price', dataType: 'number', required: false },
      ];
      const stateWithFields: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, targetFields },
      };

      const result = FileProcessingSelectors.selectTargetFields(stateWithFields);

      expect(result).toEqual(targetFields);
    });

    it('selectSuggestedTargetFields() should return empty array initially', () => {
      const stateWithNoFields: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, suggestedTargetFields: [] },
      };

      const result = FileProcessingSelectors.selectSuggestedTargetFields(stateWithNoFields);

      expect(result).toEqual([]);
    });

    it('selectSuggestedTargetFields() should return the suggested target fields', () => {
      const suggestedTargetFields = [{ name: 'ProductName', confidence: 0.95 }];
      const stateWithFields: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, suggestedTargetFields },
      };

      const result = FileProcessingSelectors.selectSuggestedTargetFields(stateWithFields);

      expect(result).toEqual(suggestedTargetFields);
    });

    it('selectFileMapping() should return null initially', () => {
      const stateWithNullMapping: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping: null },
      };

      const result = FileProcessingSelectors.selectFileMapping(stateWithNullMapping);

      expect(result).toBeNull();
    });

    it('selectFileMapping() should return the file mapping', () => {
      const fileMapping = { fieldId: 'f1', fieldMappings: [] } as any;
      const stateWithMapping: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping },
      };

      const result = FileProcessingSelectors.selectFileMapping(stateWithMapping);

      expect(result).toEqual(fileMapping);
    });

    it('selectMappingStatusCounts() should return the initial zero counts', () => {
      const stateWithCounts: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, mappingStatusCounts: { mapped: 0, unmapped: 0, ignored: 0 } },
      };

      const result = FileProcessingSelectors.selectMappingStatusCounts(stateWithCounts);

      expect(result).toEqual({ mapped: 0, unmapped: 0, ignored: 0 });
    });

    it('selectMappingStatusCounts() should return updated counts', () => {
      const mappingStatusCounts = { mapped: 5, unmapped: 3, ignored: 1 };
      const stateWithCounts: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, mappingStatusCounts },
      };

      const result = FileProcessingSelectors.selectMappingStatusCounts(stateWithCounts);

      expect(result).toEqual(mappingStatusCounts);
    });
  });
});

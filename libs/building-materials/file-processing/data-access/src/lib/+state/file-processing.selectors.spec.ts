import {
  FileProcessingEntity,
  User,
  MappingField,
  MappingOrigin,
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

    it('selectFileMapping() should return null initially', () => {
      const stateWithNullMapping: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping: null },
      };

      const result = FileProcessingSelectors.selectFileMapping(stateWithNullMapping);
    });
    it('selectCalculations() should return the calculations', () => {
      const calculations = [
        {
          targetField: 'UPC',
          dataType: 'String',
          formula: null,
          sourceFields: [{ name: 'UPC', sampleValues: ['123', '456'] }],
        },
        {
          targetField: 'Price',
          dataType: 'Number',
          formula: 'MULTIPLY(Quantity, UnitPrice)',
          sourceFields: [
            { name: 'Quantity', sampleValues: ['10'] },
            { name: 'UnitPrice', sampleValues: ['5.99'] },
          ],
        },
      ];
      const stateWithCalculations: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, calculations },
      };

      const result = FileProcessingSelectors.selectCalculations(stateWithCalculations);

      expect(result).toEqual(calculations);
    });

    it('selectCalculations() should return empty array when calculations is null', () => {
      const stateWithNullCalculations: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, calculations: null },
      };

      const result = FileProcessingSelectors.selectCalculations(stateWithNullCalculations);

      expect(result).toEqual([]);
    });

    it('selectPrimaryKeyTargetFields() should return empty array initially', () => {
      const result = FileProcessingSelectors.selectPrimaryKeyTargetFields(state);

      expect(result).toEqual([]);
    });

    it('selectPrimaryKeyTargetFields() should return the stored pk fields', () => {
      const stateWithPk: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, primaryKeyTargetFields: ['UPC', 'GTIN'] },
      };

      const result = FileProcessingSelectors.selectPrimaryKeyTargetFields(stateWithPk);

      expect(result).toEqual(['UPC', 'GTIN']);
    });

    it('selectCalculationsWithPk() should annotate calculations with isPrimaryKey flag', () => {
      const calculations = [
        { targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] },
        { targetField: 'Price', dataType: 'Number', formula: null, sourceFields: [] },
      ];
      const stateWithPk: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          calculations,
          primaryKeyTargetFields: ['UPC'],
        },
      };

      const result = FileProcessingSelectors.selectCalculationsWithPk(stateWithPk);

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({ targetField: 'UPC', isPrimaryKey: true });
      expect(result[1]).toMatchObject({ targetField: 'Price', isPrimaryKey: false });
    });

    it('selectCalculationsWithPk() should return empty array when calculations is null', () => {
      const stateWithNull: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, calculations: null, primaryKeyTargetFields: [] },
      };

      const result = FileProcessingSelectors.selectCalculationsWithPk(stateWithNull);

      expect(result).toEqual([]);
    });

    it('selectFileProcessingJob() should return null initially', () => {
      const stateWithNoJob: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileProcessingJob: null },
      };

      const result = FileProcessingSelectors.selectFileProcessingJob(stateWithNoJob);

      expect(result).toBeNull();
    });

    it('selectFileMapping() should return the file mapping', () => {
      const fileMapping = { fileId: 'f1', fieldMappings: [] } as any;
      const stateWithMapping: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping },
      };

      const result = FileProcessingSelectors.selectFileMapping(stateWithMapping);

      expect(result).toEqual(fileMapping);
    });

    it('selectMappingStatusCounts() should return zero counts when fileMapping is null', () => {
      const stateWithNullMapping: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping: null },
      };

      const result = FileProcessingSelectors.selectMappingStatusCounts(stateWithNullMapping);

      expect(result).toEqual({ mapped: 0, unmapped: 0, ignored: 0 });
    });

    it('selectMappingStatusCounts() should count mapped, unmapped and ignored from fileMapping.mappings', () => {
      const makeRow = (overrides?: Partial<MappingField>): MappingField => ({
        sourceField: 'S',
        sampleValues: [],
        targetFields: [],
        ignored: false,
        origin: MappingOrigin.Manual,
        suggestedTargetFields: [],
        ...overrides,
      });
      const stateWithMapping: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          fileMapping: {
            fileId: 'f1',
            mappings: [
              makeRow({ targetFields: ['FieldA'] }),
              makeRow({ targetFields: [] }),
              makeRow({ ignored: true }),
              makeRow({ targetFields: ['Ignore field'] }),
            ],
          },
        },
      };

      const result = FileProcessingSelectors.selectMappingStatusCounts(stateWithMapping);

      expect(result).toEqual({ mapped: 1, unmapped: 1, ignored: 2 });
    });

    it('selectOriginalFileMapping() should return null initially', () => {
      const stateWithNull: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, originalFileMapping: null },
      };

      const result = FileProcessingSelectors.selectOriginalFileMapping(stateWithNull);

      expect(result).toBeNull();
    });

    it('selectOriginalFileMapping() should return the original file mapping snapshot', () => {
      const originalFileMapping = { fileId: 'f1', mappings: [] } as any;
      const stateWithMapping: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, originalFileMapping },
      };

      const result = FileProcessingSelectors.selectOriginalFileMapping(stateWithMapping);

      expect(result).toEqual(originalFileMapping);
    });

    it('selectActiveMappings() should return empty array when fileMapping is null', () => {
      const stateWithNull: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping: null },
      };

      const result = FileProcessingSelectors.selectActiveMappings(stateWithNull);

      expect(result).toEqual([]);
    });

    it('selectActiveMappings() should return fileMapping.mappings', () => {
      const mappings = [{ sourceField: 'S', targetFields: ['F'], ignored: false } as any];
      const stateWithMapping: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping: { fileId: 'f1', mappings } },
      };

      const result = FileProcessingSelectors.selectActiveMappings(stateWithMapping);

      expect(result).toEqual(mappings);
    });

    it('selectRequiredTargetFields() should return only fields with required: true', () => {
      const targetFields: TargetField[] = [
        { name: 'ProductName', required: true },
        { name: 'Price', required: false },
        { name: 'Category', required: true },
      ];
      const stateWithFields: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, targetFields },
      };

      const result = FileProcessingSelectors.selectRequiredTargetFields(stateWithFields);

      expect(result).toEqual([
        { name: 'ProductName', required: true },
        { name: 'Category', required: true },
      ]);
    });

    it('selectUnmappedRequiredFields() should return required fields not present in any non-ignored mapping', () => {
      const targetFields: TargetField[] = [
        { name: 'ProductName', required: true },
        { name: 'Category', required: true },
      ];
      const mappings: MappingField[] = [
        {
          sourceField: 'S1',
          sampleValues: [],
          targetFields: ['ProductName'],
          ignored: false,
          origin: null,
          suggestedTargetFields: [],
        },
        {
          sourceField: 'S2',
          sampleValues: [],
          targetFields: [],
          ignored: false,
          origin: null,
          suggestedTargetFields: [],
        },
      ];
      const stateWithData: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          targetFields,
          fileMapping: { fileId: 'f1', mappings },
        },
      };

      const result = FileProcessingSelectors.selectUnmappedRequiredFields(stateWithData);

      expect(result).toEqual([{ name: 'Category', required: true }]);
    });

    it('selectUnmappedRequiredFields() should return empty array when all required fields are mapped', () => {
      const targetFields: TargetField[] = [{ name: 'ProductName', required: true }];
      const mappings: MappingField[] = [
        {
          sourceField: 'S1',
          sampleValues: [],
          targetFields: ['ProductName'],
          ignored: false,
          origin: null,
          suggestedTargetFields: [],
        },
      ];
      const stateWithData: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          targetFields,
          fileMapping: { fileId: 'f1', mappings },
        },
      };

      const result = FileProcessingSelectors.selectUnmappedRequiredFields(stateWithData);

      expect(result).toEqual([]);
    });

    it('selectUnmappedRequiredFields() should treat ignored rows as not mapped', () => {
      const targetFields: TargetField[] = [{ name: 'ProductName', required: true }];
      const mappings: MappingField[] = [
        {
          sourceField: 'S1',
          sampleValues: [],
          targetFields: ['ProductName'],
          ignored: true,
          origin: null,
          suggestedTargetFields: [],
        },
      ];
      const stateWithData: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          targetFields,
          fileMapping: { fileId: 'f1', mappings },
        },
      };

      const result = FileProcessingSelectors.selectUnmappedRequiredFields(stateWithData);

      expect(result).toEqual([{ name: 'ProductName', required: true }]);
    });

    it('selectFileProcessingJob() should return the file processing job', () => {
      const fileJob = {
        fileId: 'file-123',
        fileNo: 1,
        fileName: 'test.csv',
        manufacturerName: 'Test Manufacturer',
        status: 'InProgress' as any,
        steps: [],
        priority: 'Medium' as any,
        updatedAt: '2026-01-01',
        uploadedBy: 'testuser',
        countries: [],
        manufacturerUccNumber: '12345',
        assignedTo: 'testuser',
        uploadedAt: '2026-01-01',
      };
      const stateWithJob: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileProcessingJob: fileJob },
      };

      const result = FileProcessingSelectors.selectFileProcessingJob(stateWithJob);

      expect(result).toEqual(fileJob);
    });

    it('selectHasMappingChanged() should return false when fileMapping and originalFileMapping are both null', () => {
      const stateWithNull: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping: null, originalFileMapping: null },
      };

      const result = FileProcessingSelectors.selectHasMappingChanged(stateWithNull);

      expect(result).toBe(false);
    });

    it('selectHasMappingChanged() should return false when fileMapping and originalFileMapping are the same reference', () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      const stateWithSame: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping, originalFileMapping: fileMapping },
      };

      const result = FileProcessingSelectors.selectHasMappingChanged(stateWithSame);

      expect(result).toBe(false);
    });

    it('selectHasMappingChanged() should return true when fileMapping and originalFileMapping are different references', () => {
      const original = { fileId: 'f1', mappings: [] } as any;
      const changed = { fileId: 'f1', mappings: [{ sourceField: 'S', targetFields: ['F'] }] } as any;
      const stateWithChanged: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, fileMapping: changed, originalFileMapping: original },
      };

      const result = FileProcessingSelectors.selectHasMappingChanged(stateWithChanged);

      expect(result).toBe(true);
    });
  });

  describe('FileProcessing Selectors (comparisonResults)', () => {
    it('selectComparisonResults() should return null initially', () => {
      const stateWithNull: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, comparisonResults: null },
      };

      const result = FileProcessingSelectors.selectComparisonResults(stateWithNull);

      expect(result).toBeNull();
    });

    it('selectComparisonResults() should return the comparison results when set', () => {
      const comparisonResults = { fileId: 'file-123', summary: {}, columns: [], products: {} } as any;
      const stateWithResults: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, comparisonResults },
      };

      const result = FileProcessingSelectors.selectComparisonResults(stateWithResults);

      expect(result).toEqual(comparisonResults);
    });
  });

  describe('selectOriginalPrimaryKeyTargetFields', () => {
    it('should return empty array initially', () => {
      const stateWithEmpty: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, originalPrimaryKeyTargetFields: [] },
      };

      const result = FileProcessingSelectors.selectOriginalPrimaryKeyTargetFields(stateWithEmpty);

      expect(result).toEqual([]);
    });

    it('should return the original primary key target fields', () => {
      const originalPkFields = ['UPC', 'GTIN'];
      const stateWithPk: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, originalPrimaryKeyTargetFields: originalPkFields },
      };

      const result = FileProcessingSelectors.selectOriginalPrimaryKeyTargetFields(stateWithPk);

      expect(result).toEqual(originalPkFields);
    });
  });

  describe('selectOriginalCalculations', () => {
    it('should return null initially', () => {
      const stateWithNull: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, originalCalculations: null },
      };

      const result = FileProcessingSelectors.selectOriginalCalculations(stateWithNull);

      expect(result).toBeNull();
    });

    it('should return the original calculations', () => {
      const originalCalcs = [{ targetField: 'UPC', dataType: 'String', formula: 'CONCAT(A, B)', sourceFields: [] }];
      const stateWithCalcs: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, originalCalculations: originalCalcs },
      };

      const result = FileProcessingSelectors.selectOriginalCalculations(stateWithCalcs);

      expect(result).toEqual(originalCalcs);
    });
  });

  describe('selectAddedCalculationRows', () => {
    it('should return empty array initially', () => {
      const stateWithEmpty: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, addedCalculationRows: [] },
      };

      const result = FileProcessingSelectors.selectAddedCalculationRows(stateWithEmpty);

      expect(result).toEqual([]);
    });

    it('should return the added calculation rows', () => {
      const addedRows = [{ targetField: 'NewField', dataType: 'String', formula: null, sourceFields: [] }];
      const stateWithRows: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, addedCalculationRows: addedRows },
      };

      const result = FileProcessingSelectors.selectAddedCalculationRows(stateWithRows);

      expect(result).toEqual(addedRows);
    });
  });

  describe('selectDismissedCalculationFields', () => {
    it('should return empty array initially', () => {
      const stateWithEmpty: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, dismissedCalculationFields: [] },
      };

      const result = FileProcessingSelectors.selectDismissedCalculationFields(stateWithEmpty);

      expect(result).toEqual([]);
    });

    it('should return the dismissed calculation fields', () => {
      const dismissedFields = ['OldField1', 'OldField2'];
      const stateWithDismissed: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, dismissedCalculationFields: dismissedFields },
      };

      const result = FileProcessingSelectors.selectDismissedCalculationFields(stateWithDismissed);

      expect(result).toEqual(dismissedFields);
    });
  });

  describe('selectHasBusinessRulesChanged', () => {
    it('should return false when nothing has changed', () => {
      const stateUnchanged: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          primaryKeyTargetFields: ['UPC'],
          originalPrimaryKeyTargetFields: ['UPC'],
          addedCalculationRows: [],
          dismissedCalculationFields: [],
        },
      };

      const result = FileProcessingSelectors.selectHasBusinessRulesChanged(stateUnchanged);

      expect(result).toBe(false);
    });

    it('should return true when primary key fields have different length', () => {
      const stateChanged: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          primaryKeyTargetFields: ['UPC', 'GTIN'],
          originalPrimaryKeyTargetFields: ['UPC'],
          addedCalculationRows: [],
          dismissedCalculationFields: [],
        },
      };

      const result = FileProcessingSelectors.selectHasBusinessRulesChanged(stateChanged);

      expect(result).toBe(true);
    });

    it('should return true when primary key fields have different values', () => {
      const stateChanged: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          primaryKeyTargetFields: ['GTIN'],
          originalPrimaryKeyTargetFields: ['UPC'],
          addedCalculationRows: [],
          dismissedCalculationFields: [],
        },
      };

      const result = FileProcessingSelectors.selectHasBusinessRulesChanged(stateChanged);

      expect(result).toBe(true);
    });

    it('should return true when there are added calculation rows', () => {
      const stateWithAdded: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          primaryKeyTargetFields: ['UPC'],
          originalPrimaryKeyTargetFields: ['UPC'],
          addedCalculationRows: [{ targetField: 'NewField', dataType: 'String', formula: null, sourceFields: [] }],
          dismissedCalculationFields: [],
        },
      };

      const result = FileProcessingSelectors.selectHasBusinessRulesChanged(stateWithAdded);

      expect(result).toBe(true);
    });

    it('should return true when there are dismissed calculation fields', () => {
      const stateWithDismissed: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          primaryKeyTargetFields: ['UPC'],
          originalPrimaryKeyTargetFields: ['UPC'],
          addedCalculationRows: [],
          dismissedCalculationFields: ['OldField'],
        },
      };

      const result = FileProcessingSelectors.selectHasBusinessRulesChanged(stateWithDismissed);

      expect(result).toBe(true);
    });

    it('should return true when multiple changes exist', () => {
      const stateWithMultiple: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          primaryKeyTargetFields: ['GTIN'],
          originalPrimaryKeyTargetFields: ['UPC'],
          addedCalculationRows: [{ targetField: 'NewField', dataType: 'String', formula: null, sourceFields: [] }],
          dismissedCalculationFields: ['OldField'],
        },
      };

      const result = FileProcessingSelectors.selectHasBusinessRulesChanged(stateWithMultiple);

      expect(result).toBe(true);
    });

    it('should return false when both primary key arrays are empty', () => {
      const stateEmpty: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          primaryKeyTargetFields: [],
          originalPrimaryKeyTargetFields: [],
          addedCalculationRows: [],
          dismissedCalculationFields: [],
        },
      };

      const result = FileProcessingSelectors.selectHasBusinessRulesChanged(stateEmpty);

      expect(result).toBe(false);
    });
  });

  describe('selectUsers', () => {
    it('should return empty array from initial state', () => {
      const result = FileProcessingSelectors.selectUsers(state);
      expect(result).toEqual([]);
    });

    it('should return users when state is populated', () => {
      const mockUsers: User[] = [{ userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' }];
      const populated: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, users: mockUsers },
      };
      const result = FileProcessingSelectors.selectUsers(populated);
      expect(result).toEqual(mockUsers);
    });
  });

  describe('selectFormulaValidation', () => {
    it('should return initial formula validation state', () => {
      const result = FileProcessingSelectors.selectFormulaValidation(state);

      expect(result).toEqual({
        isValidating: false,
        isValid: false,
        errorMessage: null,
      });
    });

    it('should return formula validation state when populated', () => {
      const formulaValidation = {
        isValidating: true,
        isValid: false,
        errorMessage: null,
      };
      const stateWithValidation: FileProcessingPartialState = {
        fileProcessing: { ...state.fileProcessing, formulaValidation },
      };

      const result = FileProcessingSelectors.selectFormulaValidation(stateWithValidation);

      expect(result).toEqual(formulaValidation);
    });
  });

  describe('selectIsFormulaValidating', () => {
    it('should return false initially', () => {
      const result = FileProcessingSelectors.selectIsFormulaValidating(state);

      expect(result).toBe(false);
    });

    it('should return true when validating', () => {
      const stateValidating: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          formulaValidation: {
            isValidating: true,
            isValid: false,
            errorMessage: null,
          },
        },
      };

      const result = FileProcessingSelectors.selectIsFormulaValidating(stateValidating);

      expect(result).toBe(true);
    });
  });

  describe('selectIsFormulaValid', () => {
    it('should return false initially', () => {
      const result = FileProcessingSelectors.selectIsFormulaValid(state);

      expect(result).toBe(false);
    });

    it('should return true when formula is valid', () => {
      const stateValid: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          formulaValidation: {
            isValidating: false,
            isValid: true,
            errorMessage: null,
          },
        },
      };

      const result = FileProcessingSelectors.selectIsFormulaValid(stateValid);

      expect(result).toBe(true);
    });
  });

  describe('selectFormulaValidationError', () => {
    it('should return null initially', () => {
      const result = FileProcessingSelectors.selectFormulaValidationError(state);

      expect(result).toBeNull();
    });

    it('should return error message when validation failed', () => {
      const stateWithError: FileProcessingPartialState = {
        fileProcessing: {
          ...state.fileProcessing,
          formulaValidation: {
            isValidating: false,
            isValid: false,
            errorMessage: 'Invalid formula syntax',
          },
        },
      };

      const result = FileProcessingSelectors.selectFormulaValidationError(stateWithError);

      expect(result).toBe('Invalid formula syntax');
    });
  });
});

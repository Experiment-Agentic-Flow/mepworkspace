import { Action } from '@ngrx/store';

import * as FileProcessingActions from './file-processing.actions';
import {
  FileProcessingEntity,
  User,
  MappingField,
  MappingOrigin,
  TargetField,
  UploadFileStatus,
  FileJobStatus,
  FileJobPriority,
  Country,
} from '@hcworkspace/building-materials/file-processing/model';
import {
  FileProcessingState,
  initialFileProcessingState,
  fileProcessingReducer,
  fileProcessingAdapter,
} from './file-processing.reducer';

describe('FileProcessing Reducer', () => {
  const createFileProcessingEntity = (id: string, name = ''): FileProcessingEntity => ({
    id,
    name: name || `name-${id}`,
  });

  it('should return the initial state when state is undefined', () => {
    const action = {} as Action;
    const result = fileProcessingReducer(undefined, action);

    expect(result).toEqual(initialFileProcessingState);
    expect(result.loaded).toBe(false);
    expect(result.uploadFileStatus).toBeNull();
    expect(result.ids.length).toBe(0);
  });

  it('should return the previous state for an unknown action', () => {
    const action = {} as Action;
    const result = fileProcessingReducer(initialFileProcessingState, action);

    expect(result).toBe(initialFileProcessingState);
  });

  describe('loadFileProcessingSuccess', () => {
    it('should set loaded to true and populate entities', () => {
      const fileProcessing = [createFileProcessingEntity('PRODUCT-AAA'), createFileProcessingEntity('PRODUCT-ZZZ')];
      const action = FileProcessingActions.loadFileProcessingSuccess({ fileProcessing });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
      expect(result.entities['PRODUCT-AAA']).toEqual(fileProcessing[0]);
      expect(result.entities['PRODUCT-ZZZ']).toEqual(fileProcessing[1]);
    });

    it('should replace existing entities with new ones', () => {
      const existing = fileProcessingAdapter.setAll(
        [createFileProcessingEntity('OLD-001')],
        initialFileProcessingState
      );
      const fileProcessing = [createFileProcessingEntity('NEW-001')];
      const action = FileProcessingActions.loadFileProcessingSuccess({ fileProcessing });

      const result = fileProcessingReducer(existing, action);

      expect(result.ids).toEqual(['NEW-001']);
      expect(result.entities['OLD-001']).toBeUndefined();
    });
  });

  describe('loadFileProcessingFailure', () => {
    it('should set error and loaded to false', () => {
      const previousState: FileProcessingState = { ...initialFileProcessingState, loaded: true };
      const action = FileProcessingActions.loadFileProcessingFailure({ error: 'Test error message' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.loaded).toBe(false);
      expect(result.error).toBe('Test error message');
    });

    it('should preserve existing entities on failure', () => {
      const entity = createFileProcessingEntity('PRODUCT-AAA');
      const stateWithEntities = fileProcessingAdapter.setAll([entity], {
        ...initialFileProcessingState,
        loaded: true,
      });
      const action = FileProcessingActions.loadFileProcessingFailure({ error: 'Network error' });

      const result = fileProcessingReducer(stateWithEntities, action);

      expect(result.ids.length).toBe(1);
      expect(result.entities['PRODUCT-AAA']).toEqual(entity);
    });
  });

  describe('updateFileProcessingState', () => {
    it('should merge restored state into current state', () => {
      const fileProcessing = [createFileProcessingEntity('PRODUCT-AAA'), createFileProcessingEntity('PRODUCT-BBB')];
      const restoredState: FileProcessingState = {
        ids: ['PRODUCT-AAA', 'PRODUCT-BBB'],
        entities: {
          'PRODUCT-AAA': fileProcessing[0],
          'PRODUCT-BBB': fileProcessing[1],
        },
        loaded: true,
        selectedId: 'PRODUCT-AAA',
        uploadFileStatus: null,
        uploadFileError: null,
        uploadedFileId: null,
        manufacturers: [],
        fileProcessingJobs: null,
        fileProcessingJob: null,
        targetFields: [],
        requiredTargetFields: [],
        fileMapping: null,
        originalFileMapping: null,
        calculations: null,
        primaryKeyTargetFields: [],
      };
      const action = FileProcessingActions.updateFileProcessingState({ restoredState });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.loaded).toBe(true);
      expect(result.selectedId).toBe('PRODUCT-AAA');
      expect(result.ids.length).toBe(2);
    });

    it('should overwrite current state fields with restored state', () => {
      const previous: FileProcessingState = {
        ...initialFileProcessingState,
        loaded: true,
        error: 'old error',
        uploadFileStatus: UploadFileStatus.Failed,
      };
      const restoredState: FileProcessingState = {
        ...initialFileProcessingState,
        loaded: false,
        error: null,
        uploadFileStatus: UploadFileStatus.Done,
      };
      const action = FileProcessingActions.updateFileProcessingState({ restoredState });

      const result = fileProcessingReducer(previous, action);

      expect(result.loaded).toBe(false);
      expect(result.error).toBeNull();
      expect(result.uploadFileStatus).toBe(UploadFileStatus.Done);
    });
  });

  describe('resetState', () => {
    it('should return the initial state', () => {
      const previousState: FileProcessingState = fileProcessingAdapter.setAll(
        [createFileProcessingEntity('PRODUCT-AAA')],
        {
          ...initialFileProcessingState,
          loaded: true,
          selectedId: 'PRODUCT-AAA',
          error: 'Some error',
          uploadFileStatus: UploadFileStatus.Failed,
        }
      );
      const action = FileProcessingActions.resetState();

      const result = fileProcessingReducer(previousState, action);

      expect(result).toEqual(initialFileProcessingState);
      expect(result.loaded).toBe(false);
      expect(result.ids.length).toBe(0);
      expect(result.selectedId).toBeUndefined();
      expect(result.error).toBeUndefined();
      expect(result.uploadFileStatus).toBeNull();
    });
  });

  describe('uploadFile', () => {
    it('should set uploadFileStatus to Uploading', () => {
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const metadata = { manufacturerId: '1', priceEffectiveAt: '2026-01-01', countries: ['US'], currency: 'USD' };
      const action = FileProcessingActions.uploadFile({ file, metadata });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.uploadFileStatus).toBe(UploadFileStatus.Uploading);
    });

    it('should not change other state properties', () => {
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const metadata = { manufacturerId: '1', priceEffectiveAt: '2026-01-01', countries: ['US'], currency: 'USD' };
      const action = FileProcessingActions.uploadFile({ file, metadata });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.loaded).toBe(initialFileProcessingState.loaded);
      expect(result.ids).toEqual(initialFileProcessingState.ids);
    });
  });

  describe('uploadFileSuccess', () => {
    it('should set uploadFileStatus to Done and store the fileId', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        uploadFileStatus: UploadFileStatus.Uploading,
        uploadFileError: 'Previous upload failed',
      };
      const action = FileProcessingActions.uploadFileSuccess({
        response: {
          fileId: 'abc-123',
          status: FileJobStatus.InProgress,
          fileNo: 1,
          fileName: 'test.csv',
          manufacturerName: 'Test',
          steps: [],
          priority: FileJobPriority.Medium,
          updatedAt: '2026-01-01',
          uploadedBy: 'testuser',
          countries: [Country.US],
          manufacturerUccNumber: '12345',
          assignedTo: 'testuser',
          uploadedAt: '2026-01-01',
        },
      });

      const result = fileProcessingReducer(previousState, action);

      expect(result.uploadFileStatus).toBe(UploadFileStatus.Done);
      expect(result.uploadedFileId).toBe('abc-123');
      expect(result.uploadFileError).toBeNull();
    });
  });

  describe('cancelUpload', () => {
    it('should reset uploadFileStatus and uploadedFileId to null', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        uploadFileStatus: UploadFileStatus.Uploading,
        uploadedFileId: 'abc-123',
        uploadFileError: 'Some error',
      };
      const action = FileProcessingActions.cancelUpload();

      const result = fileProcessingReducer(previousState, action);

      expect(result.uploadFileStatus).toBeNull();
      expect(result.uploadedFileId).toBeNull();
      expect(result.uploadFileError).toBeNull();
    });
  });

  describe('uploadFileFailure', () => {
    it('should set uploadFileStatus to Failed and store the error', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        uploadFileStatus: UploadFileStatus.Uploading,
      };
      const action = FileProcessingActions.uploadFileFailure({ error: 'Upload failed' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.uploadFileStatus).toBe(UploadFileStatus.Failed);
      expect(result.uploadFileError).toBe('Upload failed');
      expect(result.uploadedFileId).toBeNull();
    });
  });

  describe('loadManufacturersSuccess', () => {
    it('should set manufacturers in state', () => {
      const manufacturers = [
        { id: '1', name: 'Acme' },
        { id: '2', name: 'Beta' },
      ];
      const action = FileProcessingActions.loadManufacturersSuccess({ manufacturers });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.manufacturers).toEqual(manufacturers);
    });
  });

  describe('loadManufacturersFailure', () => {
    it('should reset manufacturers to empty array and set error', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        manufacturers: [{ id: '1', name: 'Acme' }],
      };
      const action = FileProcessingActions.loadManufacturersFailure({ error: 'Load failed' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.manufacturers).toEqual([]);
      expect(result.error).toBe('Load failed');
    });
  });

  describe('saveFileMetadataSuccess', () => {
    const response = {
      fileId: '99',
      fileName: 'report.xlsx',
      status: FileJobStatus.InProgress,
      fileNo: 1,
      manufacturerName: 'Test',
      steps: [],
      priority: FileJobPriority.Medium,
      updatedAt: '2026-01-01',
      uploadedBy: 'testuser',
      countries: [Country.US],
      manufacturerUccNumber: '12345',
      assignedTo: 'testuser',
      uploadedAt: '2026-01-01',
    };

    it('should return empty array when fileProcessingJobs is null', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJobs: null,
      };
      const action = FileProcessingActions.saveFileMetadataSuccess({ response });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileProcessingJobs).toEqual([]);
    });

    it('should replace the matching job with the updated response', () => {
      const matchingJob = { fileId: '99', fileName: 'old.xlsx' } as any;
      const otherJob = { fileId: 'other', fileName: 'other.xlsx' } as any;
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJobs: [matchingJob, otherJob],
      };
      const action = FileProcessingActions.saveFileMetadataSuccess({ response });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileProcessingJobs).toHaveLength(2);
      expect(result.fileProcessingJobs![0]).toEqual(response);
      expect(result.fileProcessingJobs![1]).toEqual(otherJob);
    });

    it('should leave jobs unchanged when no job matches the response fileId', () => {
      const existingJob = { fileId: 'different-id', fileName: 'other.xlsx' } as any;
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJobs: [existingJob],
      };
      const action = FileProcessingActions.saveFileMetadataSuccess({ response });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileProcessingJobs).toHaveLength(1);
      expect(result.fileProcessingJobs![0]).toEqual(existingJob);
    });
  });

  describe('saveFileMetadataFailure', () => {
    it('should set error in state', () => {
      const action = FileProcessingActions.saveFileMetadataFailure({ error: 'Save failed' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.error).toBe('Save failed');
    });
  });

  describe('getFilesSuccess', () => {
    it('should replace fileProcessingJobs with the returned files', () => {
      const files = [{ id: '1' }, { id: '2' }] as any[];
      const action = FileProcessingActions.getFilesSuccess({ files });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.fileProcessingJobs).toEqual(files);
    });

    it('should replace existing fileProcessingJobs with new files', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJobs: [{ id: 'old' } as any],
      };
      const files = [{ id: 'new' }] as any[];
      const action = FileProcessingActions.getFilesSuccess({ files });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileProcessingJobs).toEqual(files);
      expect(result.fileProcessingJobs).toHaveLength(1);
    });
  });

  describe('getFilesFailure', () => {
    it('should set error and reset fileProcessingJobs to empty array', () => {
      const action = FileProcessingActions.getFilesFailure({ error: 'Load failed' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.error).toBe('Load failed');
      expect(result.fileProcessingJobs).toEqual([]);
    });

    it('should clear existing fileProcessingJobs on failure', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJobs: [{ id: '1' } as any],
      };
      const action = FileProcessingActions.getFilesFailure({ error: 'Network error' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileProcessingJobs).toEqual([]);
      expect(result.error).toBe('Network error');
    });
  });

  describe('getFile', () => {
    it('should reset fileProcessingJob to null', () => {
      const previousState = {
        ...initialFileProcessingState,
        fileProcessingJob: { id: 'existing-file', fileName: 'old.xlsx', steps: [] } as any,
      };
      const action = FileProcessingActions.getFile({ fileId: 'new-file-id' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileProcessingJob).toBeNull();
    });

    it('should preserve all other state properties when resetting fileProcessingJob', () => {
      const previousState = {
        ...initialFileProcessingState,
        fileProcessingJob: { id: 'existing-file' } as any,
        fileProcessingJobs: [{ id: 'job1' }] as any,
        calculations: [{ id: 'calc1' }] as any,
      };
      const action = FileProcessingActions.getFile({ fileId: 'new-file-id' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileProcessingJobs).toEqual(previousState.fileProcessingJobs);
      expect(result.calculations).toEqual(previousState.calculations);
    });
  });

  describe('getFileSuccess', () => {
    it('should set fileProcessingJob with the returned file', () => {
      const file = { id: '1' } as any;
      const action = FileProcessingActions.getFileSuccess({ file });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.fileProcessingJob).toEqual(file);
    });
  });

  describe('getFileFailure', () => {
    it('should set error in state', () => {
      const action = FileProcessingActions.getFileFailure({ error: 'Load failed' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.error).toBe('Load failed');
    });
  });

  describe('getTargetFields', () => {
    it('should not change any state values', () => {
      const action = FileProcessingActions.getTargetFields();

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result).toEqual(initialFileProcessingState);
    });
  });

  describe('getTargetFieldsSuccess', () => {
    it('should set targetFields in state', () => {
      const targetFields: TargetField[] = [
        { name: 'ProductName', dataType: 'string', required: true },
        { name: 'Price', dataType: 'number', required: false },
      ];
      const action = FileProcessingActions.getTargetFieldsSuccess({ targetFields });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.targetFields).toEqual(targetFields);
    });

    it('should populate requiredTargetFields with only the required fields', () => {
      const targetFields: TargetField[] = [
        { name: 'ProductName', dataType: 'string', required: true },
        { name: 'Price', dataType: 'number', required: false },
        { name: 'Category', dataType: 'string', required: true },
      ];
      const action = FileProcessingActions.getTargetFieldsSuccess({ targetFields });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.requiredTargetFields).toEqual([
        { name: 'ProductName', dataType: 'string', required: true },
        { name: 'Category', dataType: 'string', required: true },
      ]);
    });

    it('should set requiredTargetFields to empty array when no fields are required', () => {
      const targetFields: TargetField[] = [{ name: 'Price', dataType: 'number', required: false }];
      const action = FileProcessingActions.getTargetFieldsSuccess({ targetFields });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.requiredTargetFields).toEqual([]);
    });

    it('should replace existing targetFields with new ones', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        targetFields: [{ name: 'OldField', dataType: 'string', required: false }],
      };
      const targetFields: TargetField[] = [{ name: 'NewField', dataType: 'number', required: true }];
      const action = FileProcessingActions.getTargetFieldsSuccess({ targetFields });

      const result = fileProcessingReducer(previousState, action);

      expect(result.targetFields).toEqual(targetFields);
      expect(result.targetFields).toHaveLength(1);
    });
  });

  describe('getTargetFieldsFailure', () => {
    it('should set error in state', () => {
      const action = FileProcessingActions.getTargetFieldsFailure({ error: 'Failed to get target fields' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.error).toBe('Failed to get target fields');
    });

    it('should not modify targetFields on failure', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        targetFields: [{ name: 'ProductName', dataType: 'string', required: true }],
      };
      const action = FileProcessingActions.getTargetFieldsFailure({ error: 'Network error' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.targetFields).toEqual(previousState.targetFields);
    });
  });

  describe('getFileMappingSuccess', () => {
    it('should set fileMapping in state', () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      const action = FileProcessingActions.getFileMappingSuccess({ fileMapping });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.fileMapping).toEqual(fileMapping);
    });

    it('should also set originalFileMapping as an immutable snapshot', () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      const action = FileProcessingActions.getFileMappingSuccess({ fileMapping });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.originalFileMapping).toEqual(fileMapping);
    });
  });

  describe('getFileMappingFailure', () => {
    it('should set error and reset fileMapping and originalFileMapping to null', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileMapping: { fileId: 'f1', mappings: [] } as any,
        originalFileMapping: { fileId: 'f1', mappings: [] } as any,
      };
      const action = FileProcessingActions.getFileMappingFailure({ error: 'Mapping load failed' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileMapping).toBeNull();
      expect(result.originalFileMapping).toBeNull();
      expect(result.error).toBe('Mapping load failed');
    });
  });

  describe('clearFileMapping', () => {
    it('should reset fileMapping and originalFileMapping to null', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileMapping: { fileId: 'f1', mappings: [] } as any,
        originalFileMapping: { fileId: 'f1', mappings: [] } as any,
      };
      const action = FileProcessingActions.clearFileMapping();

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileMapping).toBeNull();
      expect(result.originalFileMapping).toBeNull();
    });
  });

  describe('updateMappingRow', () => {
    const makeRow = (overrides?: Partial<MappingField>): MappingField => ({
      sourceField: 'Source',
      sampleValues: [],
      targetFields: [],
      ignored: false,
      origin: MappingOrigin.Manual,
      suggestedTargetFields: [],
      ...overrides,
    });

    it('should update targetFields and origin for the row at the given index', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileMapping: { fileId: 'f1', mappings: [makeRow(), makeRow()] },
      };
      const changes = { targetFields: ['FieldA'], origin: MappingOrigin.Manual };
      const action = FileProcessingActions.updateMappingRow({ index: 0, changes });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileMapping!.mappings[0].targetFields).toEqual(['FieldA']);
      expect(result.fileMapping!.mappings[0].origin).toBe(MappingOrigin.Manual);
    });

    it('should not mutate other rows', () => {
      const row1 = makeRow({ sourceField: 'Row1', targetFields: ['Existing'] });
      const row2 = makeRow({ sourceField: 'Row2', targetFields: ['Other'] });
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileMapping: { fileId: 'f1', mappings: [row1, row2] },
      };
      const action = FileProcessingActions.updateMappingRow({ index: 0, changes: { targetFields: ['Changed'] } });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileMapping!.mappings[1].targetFields).toEqual(['Other']);
    });

    it('should not mutate originalFileMapping', () => {
      const originalMapping = { fileId: 'f1', mappings: [makeRow()] };
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileMapping: { ...originalMapping },
        originalFileMapping: originalMapping,
      };
      const action = FileProcessingActions.updateMappingRow({ index: 0, changes: { targetFields: ['NewField'] } });

      const result = fileProcessingReducer(previousState, action);

      expect(result.originalFileMapping!.mappings[0].targetFields).toEqual([]);
    });

    it('should return null fileMapping unchanged when fileMapping is null', () => {
      const action = FileProcessingActions.updateMappingRow({ index: 0, changes: { targetFields: ['FieldA'] } });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.fileMapping).toBeNull();
    });
  });

  describe('getCalculations', () => {
    it('should reset calculations to null and primaryKeyTargetFields to empty array', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: [{ targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] }],
        primaryKeyTargetFields: ['UPC'],
      };
      const action = FileProcessingActions.getCalculations({ fileId: 'test-123' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations).toBeNull();
      expect(result.primaryKeyTargetFields).toEqual([]);
    });
  });

  describe('getCalculationsSuccess', () => {
    it('should set calculations in state', () => {
      const calculations = [
        {
          targetField: 'UPC',
          dataType: 'String',
          formula: null,
          sourceFields: [
            {
              name: 'UPC',
              sampleValues: ['69029108774', '69029108763'],
            },
          ],
        },
      ];
      const action = FileProcessingActions.getCalculationsSuccess({ calculations, primaryKeyTargetFields: ['UPC'] });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.calculations).toEqual(calculations);
      expect(result.primaryKeyTargetFields).toEqual(['UPC']);
    });

    it('should replace existing calculations with new ones', () => {
      const oldCalculations = [
        {
          targetField: 'OldField',
          dataType: 'String',
          formula: null,
          sourceFields: [],
        },
      ];
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: oldCalculations,
        primaryKeyTargetFields: ['OldField'],
      };
      const newCalculations = [
        {
          targetField: 'Price',
          dataType: 'Number',
          formula: 'MULTIPLY(Quantity, UnitPrice)',
          sourceFields: [
            {
              name: 'Quantity',
              sampleValues: ['10', '20'],
            },
            {
              name: 'UnitPrice',
              sampleValues: ['5.99', '12.50'],
            },
          ],
        },
      ];
      const action = FileProcessingActions.getCalculationsSuccess({
        calculations: newCalculations,
        primaryKeyTargetFields: ['Price'],
      });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations).toEqual(newCalculations);
      expect(result.calculations).toHaveLength(1);
      expect(result.primaryKeyTargetFields).toEqual(['Price']);
    });
  });

  describe('togglePrimaryKeyTargetField', () => {
    it('should add a targetField to primaryKeyTargetFields when it is not present', () => {
      const action = FileProcessingActions.togglePrimaryKeyTargetField({ targetField: 'UPC' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.primaryKeyTargetFields).toEqual(['UPC']);
    });

    it('should remove a targetField from primaryKeyTargetFields when it is already present', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        primaryKeyTargetFields: ['UPC', 'GTIN'],
      };
      const action = FileProcessingActions.togglePrimaryKeyTargetField({ targetField: 'UPC' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.primaryKeyTargetFields).toEqual(['GTIN']);
    });

    it('should keep other primaryKeyTargetFields unchanged when adding a new one', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        primaryKeyTargetFields: ['GTIN'],
      };
      const action = FileProcessingActions.togglePrimaryKeyTargetField({ targetField: 'UPC' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.primaryKeyTargetFields).toEqual(['GTIN', 'UPC']);
    });
  });

  describe('getCalculationsFailure', () => {
    it('should set error and reset calculations to null', () => {
      const previousCalculations = [
        {
          targetField: 'UPC',
          dataType: 'String',
          formula: null,
          sourceFields: [
            {
              name: 'UPC',
              sampleValues: ['123'],
            },
          ],
        },
      ];
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: previousCalculations,
      };
      const action = FileProcessingActions.getCalculationsFailure({ error: 'Failed to load calculations' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations).toBeNull();
      expect(result.error).toBe('Failed to load calculations');
    });

    it('should set error when calculations is already null', () => {
      const action = FileProcessingActions.getCalculationsFailure({ error: 'Network error' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.calculations).toBeNull();
      expect(result.error).toBe('Network error');
    });
  });

  describe('saveCalculationsSuccess', () => {
    it('should update calculations and originalCalculations with saved calculations', () => {
      const calculations = [{ targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] }];
      const action = FileProcessingActions.saveCalculationsSuccess({ calculations });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.calculations).toEqual(calculations);
      expect(result.originalCalculations).toEqual(calculations);
    });

    it('should reset originalPrimaryKeyTargetFields to match primaryKeyTargetFields after save', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        primaryKeyTargetFields: ['UPC', 'GTIN'],
        originalPrimaryKeyTargetFields: ['OldPK'],
      };
      const calculations = [{ targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] }];
      const action = FileProcessingActions.saveCalculationsSuccess({ calculations });

      const result = fileProcessingReducer(previousState, action);

      expect(result.originalPrimaryKeyTargetFields).toEqual(['UPC', 'GTIN']);
    });

    it('should reset addedCalculationRows to empty after save', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        addedCalculationRows: [{ targetField: 'NewField', dataType: 'String', formula: null, sourceFields: [] }],
      };
      const calculations = [{ targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] }];
      const action = FileProcessingActions.saveCalculationsSuccess({ calculations });

      const result = fileProcessingReducer(previousState, action);

      expect(result.addedCalculationRows).toEqual([]);
    });

    it('should reset dismissedCalculationFields to empty after save', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        dismissedCalculationFields: ['DismissedField', 'AnotherField'],
      };
      const calculations = [{ targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] }];
      const action = FileProcessingActions.saveCalculationsSuccess({ calculations });

      const result = fileProcessingReducer(previousState, action);

      expect(result.dismissedCalculationFields).toEqual([]);
    });

    it('should reset all business rules tracking state after successful save', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        primaryKeyTargetFields: ['UPC', 'GTIN'],
        originalPrimaryKeyTargetFields: ['OldPK'],
        addedCalculationRows: [{ targetField: 'NewField', dataType: 'String', formula: null, sourceFields: [] }],
        dismissedCalculationFields: ['DismissedField'],
        calculations: [{ targetField: 'OldCalc', dataType: 'String', formula: null, sourceFields: [] }],
        originalCalculations: [{ targetField: 'OldCalc', dataType: 'String', formula: null, sourceFields: [] }],
      };
      const newCalculations = [{ targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] }];
      const action = FileProcessingActions.saveCalculationsSuccess({ calculations: newCalculations });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations).toEqual(newCalculations);
      expect(result.originalCalculations).toEqual(newCalculations);
      expect(result.originalPrimaryKeyTargetFields).toEqual(['UPC', 'GTIN']);
      expect(result.addedCalculationRows).toEqual([]);
      expect(result.dismissedCalculationFields).toEqual([]);
    });
  });

  describe('getComparisonResultsSuccess', () => {
    it('should set comparisonResults in state', () => {
      const results = { fileId: 'file-123' } as any;
      const action = FileProcessingActions.getComparisonResultsSuccess({ results });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.comparisonResults).toEqual(results);
    });

    it('should replace existing comparisonResults with new ones', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        comparisonResults: { fileId: 'old' } as any,
      };
      const results = { fileId: 'new' } as any;
      const action = FileProcessingActions.getComparisonResultsSuccess({ results });

      const result = fileProcessingReducer(previousState, action);

      expect(result.comparisonResults).toEqual(results);
    });
  });

  describe('getComparisonResultsFailure', () => {
    it('should set error and reset comparisonResults to null', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        comparisonResults: { fileId: 'file-123' } as any,
      };
      const action = FileProcessingActions.getComparisonResultsFailure({ error: 'Failed to get comparison results' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.comparisonResults).toBeNull();
      expect(result.error).toBe('Failed to get comparison results');
    });

    it('should set error when comparisonResults is already null', () => {
      const action = FileProcessingActions.getComparisonResultsFailure({ error: 'Network error' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.comparisonResults).toBeNull();
      expect(result.error).toBe('Network error');
    });
  });

  describe('confirmTransformation', () => {
    it('should not change state when confirmTransformation is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJob: {
          id: 'test-file-123',
          fileName: 'test.xlsx',
          fileStatus: 'Processing',
          steps: [],
          activeStep: 'Mapping',
          transformationSummary: null,
        } as any,
      };
      const action = FileProcessingActions.confirmTransformation({ fileId: 'test-file-123' });

      const result = fileProcessingReducer(previousState, action);

      expect(result).toEqual(previousState);
    });
  });

  describe('confirmTransformationSuccess', () => {
    it('should not change state when confirmTransformationSuccess is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJob: {
          id: 'test-file-123',
          fileName: 'test.xlsx',
          fileStatus: 'Processing',
          steps: [],
          activeStep: 'RawDataTransformation',
          transformationSummary: null,
        } as any,
      };
      const action = FileProcessingActions.confirmTransformationSuccess();

      const result = fileProcessingReducer(previousState, action);

      expect(result).toEqual(previousState);
    });
  });

  describe('confirmTransformationFailure', () => {
    it('should set error when confirmTransformationFailure is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJob: {
          id: 'test-file-123',
          fileName: 'test.xlsx',
          fileStatus: 'Processing',
          steps: [],
          activeStep: 'RawDataTransformation',
          transformationSummary: null,
        } as any,
      };
      const action = FileProcessingActions.confirmTransformationFailure({
        error: 'Transformation confirmation failed',
      });

      const result = fileProcessingReducer(previousState, action);

      expect(result.error).toBe('Transformation confirmation failed');
      expect(result.fileProcessingJob).toEqual(previousState.fileProcessingJob);
    });
  });

  describe('downloadTransformationErrorReport', () => {
    it('should not change state when downloadTransformationErrorReport is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJob: {
          id: 'test-file-123',
          fileName: 'test.xlsx',
          fileStatus: 'Processing',
          steps: [],
          activeStep: 'RawDataTransformation',
          transformationSummary: null,
        } as any,
      };
      const action = FileProcessingActions.downloadTransformationErrorReport({ fileId: 'test-file-123' });

      const result = fileProcessingReducer(previousState, action);

      expect(result).toEqual(previousState);
    });
  });

  describe('downloadTransformationErrorReportSuccess', () => {
    it('should not change state when downloadTransformationErrorReportSuccess is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJob: {
          id: 'test-file-123',
          fileName: 'test.xlsx',
          fileStatus: 'Processing',
          steps: [],
          activeStep: 'RawDataTransformation',
          transformationSummary: null,
        } as any,
      };
      const action = FileProcessingActions.downloadTransformationErrorReportSuccess();

      const result = fileProcessingReducer(previousState, action);

      expect(result).toEqual(previousState);
    });
  });

  describe('downloadTransformationErrorReportFailure', () => {
    it('should set error when downloadTransformationErrorReportFailure is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJob: {
          id: 'test-file-123',
          fileName: 'test.xlsx',
          fileStatus: 'Processing',
          steps: [],
          activeStep: 'RawDataTransformation',
          transformationSummary: null,
        } as any,
      };
      const action = FileProcessingActions.downloadTransformationErrorReportFailure({ error: 'Download failed' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.error).toBe('Download failed');
      expect(result.fileProcessingJob).toEqual(previousState.fileProcessingJob);
    });
  });

  describe('saveFileMappingSuccess', () => {
    it('should update fileMapping and originalFileMapping with the saved mapping', () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      const action = FileProcessingActions.saveFileMappingSuccess({ fileMapping });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.fileMapping).toEqual(fileMapping);
      expect(result.originalFileMapping).toEqual(fileMapping);
    });

    it('should replace existing fileMapping and originalFileMapping', () => {
      const existingMapping = { fileId: 'old', mappings: [] } as any;
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileMapping: existingMapping,
        originalFileMapping: existingMapping,
      };
      const newMapping = { fileId: 'new', mappings: [] } as any;
      const action = FileProcessingActions.saveFileMappingSuccess({ fileMapping: newMapping });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileMapping).toEqual(newMapping);
      expect(result.originalFileMapping).toEqual(newMapping);
    });
  });

  describe('saveFileMappingFailure', () => {
    it('should set error in state', () => {
      const action = FileProcessingActions.saveFileMappingFailure({ error: 'Save mapping failed' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.error).toBe('Save mapping failed');
    });

    it('should not modify fileMapping on failure', () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileMapping,
      };
      const action = FileProcessingActions.saveFileMappingFailure({ error: 'Save mapping failed' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileMapping).toEqual(fileMapping);
    });
  });

  describe('confirmComparison', () => {
    it('should not change state when confirmComparison is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJob: {
          id: 'test-file-123',
          fileName: 'test.xlsx',
          fileStatus: 'Processing',
          steps: [],
          activeStep: 'MatchingAndComparison',
          transformationSummary: null,
        } as any,
      };
      const action = FileProcessingActions.confirmComparison({ fileId: 'test-file-123' });

      const result = fileProcessingReducer(previousState, action);

      expect(result).toEqual(previousState);
    });
  });

  describe('confirmComparisonSuccess', () => {
    it('should not change state when confirmComparisonSuccess is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJob: {
          id: 'test-file-123',
          fileName: 'test.xlsx',
          fileStatus: 'Processing',
          steps: [],
          activeStep: 'MatchingAndComparison',
          transformationSummary: null,
        } as any,
      };
      const action = FileProcessingActions.confirmComparisonSuccess();

      const result = fileProcessingReducer(previousState, action);

      expect(result).toEqual(previousState);
    });
  });

  describe('confirmComparisonFailure', () => {
    it('should set error when confirmComparisonFailure is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJob: {
          id: 'test-file-123',
          fileName: 'test.xlsx',
          fileStatus: 'Processing',
          steps: [],
          activeStep: 'MatchingAndComparison',
          transformationSummary: null,
        } as any,
      };
      const action = FileProcessingActions.confirmComparisonFailure({ error: 'Comparison confirmation failed' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.error).toBe('Comparison confirmation failed');
      expect(result.fileProcessingJob).toEqual(previousState.fileProcessingJob);
    });

    it('should not modify other state properties when confirmComparisonFailure is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        fileProcessingJobs: [{ id: 'test-file-123' } as any],
      };
      const action = FileProcessingActions.confirmComparisonFailure({ error: 'Comparison confirmation failed' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.fileProcessingJobs).toEqual(previousState.fileProcessingJobs);
    });
  });

  describe('getCalculationChanges', () => {
    it('should set calculationChanges to null when getCalculationChanges is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculationChanges: {
          hasChanges: true,
          fileId: 'old-file',
          primaryKeyChanges: [],
          mappingChanges: [],
          calculationChanges: [],
        },
      };
      const action = FileProcessingActions.getCalculationChanges({ fileId: 'new-file' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculationChanges).toBeNull();
    });

    it('should not modify other state properties when getCalculationChanges is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: [{ targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] }],
        primaryKeyTargetFields: ['UPC'],
      };
      const action = FileProcessingActions.getCalculationChanges({ fileId: 'test-file' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations).toEqual(previousState.calculations);
      expect(result.primaryKeyTargetFields).toEqual(previousState.primaryKeyTargetFields);
    });
  });

  describe('getCalculationChangesSuccess', () => {
    it('should set calculationChanges when getCalculationChangesSuccess is dispatched', () => {
      const changes = {
        hasChanges: true,
        fileId: 'file-123',
        primaryKeyChanges: [{ previousPrimaryKeys: ['OldPK'], newPrimaryKey: ['NewPK'] }],
        mappingChanges: [{ sourceField: 'Source', previousTargetFields: ['Old'], newTargetFields: ['New'] }],
        calculationChanges: [{ targetField: 'Field', previousFormula: 'OldFormula', newFormula: 'NewFormula' }],
      };
      const action = FileProcessingActions.getCalculationChangesSuccess({ changes });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.calculationChanges).toEqual(changes);
    });

    it('should set calculationChanges with hasChanges false when no changes exist', () => {
      const changes = {
        hasChanges: false,
        fileId: 'file-456',
        primaryKeyChanges: [],
        mappingChanges: [],
        calculationChanges: [],
      };
      const action = FileProcessingActions.getCalculationChangesSuccess({ changes });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.calculationChanges).toEqual(changes);
      expect(result.calculationChanges?.hasChanges).toBe(false);
    });

    it('should replace existing calculationChanges with new ones', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculationChanges: {
          hasChanges: true,
          fileId: 'old-file',
          primaryKeyChanges: [{ previousPrimaryKeys: ['A'], newPrimaryKey: ['B'] }],
          mappingChanges: [],
          calculationChanges: [],
        },
      };
      const newChanges = {
        hasChanges: false,
        fileId: 'new-file',
        primaryKeyChanges: [],
        mappingChanges: [],
        calculationChanges: [],
      };
      const action = FileProcessingActions.getCalculationChangesSuccess({ changes: newChanges });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculationChanges).toEqual(newChanges);
      expect(result.calculationChanges?.fileId).toBe('new-file');
    });

    it('should not modify other state properties when getCalculationChangesSuccess is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: [{ targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] }],
        primaryKeyTargetFields: ['UPC'],
      };
      const changes = {
        hasChanges: true,
        fileId: 'file-789',
        primaryKeyChanges: [],
        mappingChanges: [],
        calculationChanges: [],
      };
      const action = FileProcessingActions.getCalculationChangesSuccess({ changes });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations).toEqual(previousState.calculations);
      expect(result.primaryKeyTargetFields).toEqual(previousState.primaryKeyTargetFields);
    });
  });

  describe('getCalculationChangesFailure', () => {
    it('should set error and calculationChanges to null when getCalculationChangesFailure is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculationChanges: {
          hasChanges: true,
          fileId: 'file-123',
          primaryKeyChanges: [],
          mappingChanges: [],
          calculationChanges: [],
        },
      };
      const action = FileProcessingActions.getCalculationChangesFailure({ error: 'Failed to load changes' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.error).toBe('Failed to load changes');
      expect(result.calculationChanges).toBeNull();
    });

    it('should not modify other state properties when getCalculationChangesFailure is dispatched', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: [{ targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] }],
        primaryKeyTargetFields: ['UPC'],
      };
      const action = FileProcessingActions.getCalculationChangesFailure({ error: 'Network error' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations).toEqual(previousState.calculations);
      expect(result.primaryKeyTargetFields).toEqual(previousState.primaryKeyTargetFields);
    });
  });

  describe('addCalculationRow', () => {
    it('should add a calculation row to addedCalculationRows', () => {
      const calculation = { targetField: 'NewField', dataType: 'String', formula: null, sourceFields: [] };
      const action = FileProcessingActions.addCalculationRow({ calculation });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.addedCalculationRows).toEqual([calculation]);
    });

    it('should append to existing addedCalculationRows', () => {
      const existingCalc = { targetField: 'ExistingField', dataType: 'String', formula: null, sourceFields: [] };
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        addedCalculationRows: [existingCalc],
      };
      const newCalc = { targetField: 'NewField', dataType: 'String', formula: null, sourceFields: [] };
      const action = FileProcessingActions.addCalculationRow({ calculation: newCalc });

      const result = fileProcessingReducer(previousState, action);

      expect(result.addedCalculationRows).toEqual([existingCalc, newCalc]);
    });
  });

  describe('removeCalculationRow', () => {
    it('should remove from addedCalculationRows when targetField exists there', () => {
      const addedCalc = { targetField: 'AddedField', dataType: 'String', formula: null, sourceFields: [] };
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        addedCalculationRows: [addedCalc],
      };
      const action = FileProcessingActions.removeCalculationRow({ targetField: 'AddedField' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.addedCalculationRows).toEqual([]);
      expect(result.dismissedCalculationFields).toEqual([]);
    });

    it('should add to dismissedCalculationFields when targetField is not in addedCalculationRows', () => {
      const action = FileProcessingActions.removeCalculationRow({ targetField: 'ServerField' });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.addedCalculationRows).toEqual([]);
      expect(result.dismissedCalculationFields).toEqual(['ServerField']);
    });

    it('should append to existing dismissedCalculationFields', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        dismissedCalculationFields: ['OldField'],
      };
      const action = FileProcessingActions.removeCalculationRow({ targetField: 'AnotherField' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.dismissedCalculationFields).toEqual(['OldField', 'AnotherField']);
    });

    it('should only remove matching row from addedCalculationRows', () => {
      const calc1 = { targetField: 'Field1', dataType: 'String', formula: null, sourceFields: [] };
      const calc2 = { targetField: 'Field2', dataType: 'String', formula: null, sourceFields: [] };
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        addedCalculationRows: [calc1, calc2],
      };
      const action = FileProcessingActions.removeCalculationRow({ targetField: 'Field1' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.addedCalculationRows).toEqual([calc2]);
      expect(result.dismissedCalculationFields).toEqual([]);
    });

    it('should not add duplicate entries to dismissedCalculationFields', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        dismissedCalculationFields: ['ExistingField'],
      };
      const action = FileProcessingActions.removeCalculationRow({ targetField: 'ExistingField' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.dismissedCalculationFields).toEqual(['ExistingField']);
    });

    it('should return unchanged state when field is already dismissed', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        dismissedCalculationFields: ['DismissedField', 'AnotherField'],
      };
      const action = FileProcessingActions.removeCalculationRow({ targetField: 'DismissedField' });

      const result = fileProcessingReducer(previousState, action);

      expect(result).toBe(previousState);
    });
  });

  describe('updateCalculationFormula', () => {
    it('should update formula in addedCalculationRows when targetField exists there', () => {
      const addedCalc = { targetField: 'AddedField', dataType: 'String', formula: null, sourceFields: [] };
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        addedCalculationRows: [addedCalc],
      };
      const action = FileProcessingActions.updateCalculationFormula({
        targetField: 'AddedField',
        formula: 'NEW_FORMULA',
      });

      const result = fileProcessingReducer(previousState, action);

      expect(result.addedCalculationRows[0].formula).toBe('NEW_FORMULA');
    });

    it('should only update matching row in addedCalculationRows', () => {
      const addedCalc1 = { targetField: 'Field1', dataType: 'String', formula: 'FORMULA1', sourceFields: [] };
      const addedCalc2 = { targetField: 'Field2', dataType: 'String', formula: 'FORMULA2', sourceFields: [] };
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        addedCalculationRows: [addedCalc1, addedCalc2],
      };
      const action = FileProcessingActions.updateCalculationFormula({
        targetField: 'Field1',
        formula: 'UPDATED',
      });

      const result = fileProcessingReducer(previousState, action);

      expect(result.addedCalculationRows[0].formula).toBe('UPDATED');
      expect(result.addedCalculationRows[1].formula).toBe('FORMULA2');
    });

    it('should update formula in calculations when targetField is a server row', () => {
      const serverCalc = { targetField: 'ServerField', dataType: 'String', formula: 'OLD_FORMULA', sourceFields: [] };
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: [serverCalc],
      };
      const action = FileProcessingActions.updateCalculationFormula({
        targetField: 'ServerField',
        formula: 'NEW_FORMULA',
      });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations?.[0].formula).toBe('NEW_FORMULA');
    });

    it('should set formula to null when clearing a formula', () => {
      const serverCalc = {
        targetField: 'ServerField',
        dataType: 'String',
        formula: 'EXISTING_FORMULA',
        sourceFields: [],
      };
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: [serverCalc],
      };
      const action = FileProcessingActions.updateCalculationFormula({ targetField: 'ServerField', formula: null });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations?.[0].formula).toBeNull();
    });

    it('should only update the matching calculation row', () => {
      const calc1 = { targetField: 'Field1', dataType: 'String', formula: 'FORMULA1', sourceFields: [] };
      const calc2 = { targetField: 'Field2', dataType: 'String', formula: 'FORMULA2', sourceFields: [] };
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: [calc1, calc2],
      };
      const action = FileProcessingActions.updateCalculationFormula({ targetField: 'Field1', formula: 'UPDATED' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations?.[0].formula).toBe('UPDATED');
      expect(result.calculations?.[1].formula).toBe('FORMULA2');
    });

    it('should return null calculations when calculations is null', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        calculations: null,
      };
      const action = FileProcessingActions.updateCalculationFormula({
        targetField: 'NonExistent',
        formula: 'FORMULA',
      });

      const result = fileProcessingReducer(previousState, action);

      expect(result.calculations).toBeNull();
    });
  });

  describe('loadUsers', () => {
    const mockUsers: User[] = [
      { userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' },
      { userId: 'u2', firstName: 'Bob', lastName: 'Jones', email: 'bob@example.com' },
    ];

    it('should populate users on success', () => {
      const action = FileProcessingActions.loadUsersSuccess({ users: mockUsers });
      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.users).toEqual(mockUsers);
    });

    it('should clear users and set error on failure', () => {
      const previousState: FileProcessingState = { ...initialFileProcessingState, users: mockUsers };
      const action = FileProcessingActions.loadUsersFailure({ error: 'Failed' });
      const result = fileProcessingReducer(previousState, action);

      expect(result.users).toEqual([]);
      expect(result.error).toBe('Failed');
    });
  });

  describe('validateFormula', () => {
    it('should set isValidating to true and reset validation state', () => {
      const action = FileProcessingActions.validateFormula({ formula: 'A + B', sourceFields: ['A', 'B'] });

      const result = fileProcessingReducer(initialFileProcessingState, action);

      expect(result.formulaValidation.isValidating).toBe(true);
      expect(result.formulaValidation.isValid).toBe(false);
      expect(result.formulaValidation.errorMessage).toBeNull();
    });

    it('should reset previous validation state when starting new validation', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        formulaValidation: {
          isValidating: false,
          isValid: true,
          errorMessage: null,
        },
      };
      const action = FileProcessingActions.validateFormula({ formula: 'C * D', sourceFields: ['C', 'D'] });

      const result = fileProcessingReducer(previousState, action);

      expect(result.formulaValidation.isValidating).toBe(true);
      expect(result.formulaValidation.isValid).toBe(false);
    });
  });

  describe('validateFormulaSuccess', () => {
    it('should set isValid to true and clear validating flag when formula is valid', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        formulaValidation: {
          isValidating: true,
          isValid: false,
          errorMessage: null,
        },
      };
      const action = FileProcessingActions.validateFormulaSuccess({ isValid: true, errorMessage: null });

      const result = fileProcessingReducer(previousState, action);

      expect(result.formulaValidation.isValidating).toBe(false);
      expect(result.formulaValidation.isValid).toBe(true);
      expect(result.formulaValidation.errorMessage).toBeNull();
    });

    it('should set isValid to false and error message when formula is invalid', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        formulaValidation: {
          isValidating: true,
          isValid: false,
          errorMessage: null,
        },
      };
      const action = FileProcessingActions.validateFormulaSuccess({
        isValid: false,
        errorMessage: 'Invalid syntax at position 5',
      });

      const result = fileProcessingReducer(previousState, action);

      expect(result.formulaValidation.isValidating).toBe(false);
      expect(result.formulaValidation.isValid).toBe(false);
      expect(result.formulaValidation.errorMessage).toBe('Invalid syntax at position 5');
    });
  });

  describe('validateFormulaFailure', () => {
    it('should set error message and clear validating flag', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        formulaValidation: {
          isValidating: true,
          isValid: false,
          errorMessage: null,
        },
      };
      const action = FileProcessingActions.validateFormulaFailure({ error: 'Validation service unavailable' });

      const result = fileProcessingReducer(previousState, action);

      expect(result.formulaValidation.isValidating).toBe(false);
      expect(result.formulaValidation.isValid).toBe(false);
      expect(result.formulaValidation.errorMessage).toBe('Validation service unavailable');
    });
  });

  describe('resetFormulaValidation', () => {
    it('should reset formulaValidation to initial state', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        formulaValidation: {
          isValidating: false,
          isValid: true,
          errorMessage: null,
        },
      };
      const action = FileProcessingActions.resetFormulaValidation();

      const result = fileProcessingReducer(previousState, action);

      expect(result.formulaValidation.isValidating).toBe(false);
      expect(result.formulaValidation.isValid).toBe(false);
      expect(result.formulaValidation.errorMessage).toBeNull();
    });

    it('should clear error message when resetting', () => {
      const previousState: FileProcessingState = {
        ...initialFileProcessingState,
        formulaValidation: {
          isValidating: false,
          isValid: false,
          errorMessage: 'Previous error',
        },
      };
      const action = FileProcessingActions.resetFormulaValidation();

      const result = fileProcessingReducer(previousState, action);

      expect(result.formulaValidation.errorMessage).toBeNull();
    });
  });
});

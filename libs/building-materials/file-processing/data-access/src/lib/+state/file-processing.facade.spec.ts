import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StoreModule, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import * as FileProcessingActions from './file-processing.actions';
import { FileProcessingFacade } from './file-processing.facade';
import {
  CalculationChangesResponse,
  FileCalculation,
  FileProcessingEntity,
  FileJob,
  FileJobStatus,
  FileMetadata,
  MappingField,
  MappingOrigin,
  TargetField,
  UploadFileStatus,
  User,
} from '@hcworkspace/building-materials/file-processing/model';
import { FILE_PROCESSING_FEATURE_KEY, FileProcessingState, fileProcessingReducer } from './file-processing.reducer';

interface TestSchema {
  fileProcessing: FileProcessingState;
}

describe('FileProcessingFacade', () => {
  let facade: FileProcessingFacade;
  let store: Store<TestSchema>;

  const createFileProcessingEntity = (id: string, name = ''): FileProcessingEntity => ({
    id,
    name: name || `name-${id}`,
  });

  beforeEach(() => {
    @NgModule({
      imports: [StoreModule.forFeature(FILE_PROCESSING_FEATURE_KEY, fileProcessingReducer)],
      providers: [FileProcessingFacade],
    })
    class CustomFeatureModule {}

    @NgModule({
      imports: [StoreModule.forRoot({}), CustomFeatureModule],
    })
    class RootModule {}

    TestBed.configureTestingModule({ imports: [RootModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(FileProcessingFacade);
  });

  describe('loaded$', () => {
    it('should emit false initially', async () => {
      const isLoaded = await firstValueFrom(facade.loaded$);
      expect(isLoaded).toBe(false);
    });

    it('should emit true after loadFileProcessingSuccess', async () => {
      store.dispatch(
        FileProcessingActions.loadFileProcessingSuccess({
          fileProcessing: [createFileProcessingEntity('AAA')],
        })
      );

      const isLoaded = await firstValueFrom(facade.loaded$);
      expect(isLoaded).toBe(true);
    });

    it('should emit false after loadFileProcessingFailure', async () => {
      store.dispatch(FileProcessingActions.loadFileProcessingFailure({ error: 'Test error' }));

      const isLoaded = await firstValueFrom(facade.loaded$);
      expect(isLoaded).toBe(false);
    });

    it('should emit false after resetState', async () => {
      store.dispatch(
        FileProcessingActions.loadFileProcessingSuccess({
          fileProcessing: [createFileProcessingEntity('AAA')],
        })
      );
      store.dispatch(FileProcessingActions.resetState());

      const isLoaded = await firstValueFrom(facade.loaded$);
      expect(isLoaded).toBe(false);
    });
  });

  describe('allFileProcessing$', () => {
    it('should emit an empty list initially', async () => {
      const list = await firstValueFrom(facade.allFileProcessing$);
      expect(list.length).toBe(0);
    });

    it('should emit entities after loadFileProcessingSuccess', async () => {
      store.dispatch(
        FileProcessingActions.loadFileProcessingSuccess({
          fileProcessing: [createFileProcessingEntity('AAA'), createFileProcessingEntity('BBB')],
        })
      );

      const list = await firstValueFrom(facade.allFileProcessing$);
      expect(list.length).toBe(2);
    });

    it('should emit empty list after resetState', async () => {
      store.dispatch(
        FileProcessingActions.loadFileProcessingSuccess({
          fileProcessing: [createFileProcessingEntity('AAA'), createFileProcessingEntity('BBB')],
        })
      );
      store.dispatch(FileProcessingActions.resetState());

      const list = await firstValueFrom(facade.allFileProcessing$);
      expect(list.length).toBe(0);
    });

    it('should emit updated list after updateFileProcessingState', async () => {
      const entities = [createFileProcessingEntity('AAA'), createFileProcessingEntity('BBB')];
      store.dispatch(
        FileProcessingActions.updateFileProcessingState({
          restoredState: {
            ids: ['AAA', 'BBB'],
            entities: { AAA: entities[0], BBB: entities[1] },
            loaded: true,
            selectedId: 'AAA',
            uploadFileStatus: null,
            uploadFileError: null,
            uploadedFileId: null,
            manufacturers: [],
            fileProcessingJobs: [],
            fileProcessingJob: null,
            targetFields: [],
            requiredTargetFields: [],
            fileMapping: null,
            originalFileMapping: null,
            calculations: [],
            primaryKeyTargetFields: [],
            comparisonResults: null,
            calculationChanges: null,
            originalCalculations: [],
            dismissedCalculationFields: [],
            addedCalculationRows: [],
            originalPrimaryKeyTargetFields: [],
            users: [],
            formulaValidation: {
              isValidating: false,
              isValid: false,
              errorMessage: null,
            },
          },
        })
      );

      const list = await firstValueFrom(facade.allFileProcessing$);
      expect(list.length).toBe(2);
    });
  });

  describe('selectedFileProcessing$', () => {
    it('should emit undefined when no entity is selected', async () => {
      const selected = await firstValueFrom(facade.selectedFileProcessing$);
      expect(selected).toBeUndefined();
    });

    it('should emit the selected entity after selectedId is set', async () => {
      const entities = [createFileProcessingEntity('AAA', 'Entity A'), createFileProcessingEntity('BBB', 'Entity B')];
      store.dispatch(FileProcessingActions.loadFileProcessingSuccess({ fileProcessing: entities }));
      store.dispatch(
        FileProcessingActions.updateFileProcessingState({
          restoredState: { selectedId: 'AAA' } as any,
        })
      );

      const selected = await firstValueFrom(facade.selectedFileProcessing$);
      expect(selected).toBeDefined();
      expect(selected?.id).toBe('AAA');
      expect(selected?.name).toBe('Entity A');
    });

    it('should emit undefined after resetState clears selectedId', async () => {
      const entities = [createFileProcessingEntity('AAA', 'Entity A')];
      store.dispatch(FileProcessingActions.loadFileProcessingSuccess({ fileProcessing: entities }));
      store.dispatch(
        FileProcessingActions.updateFileProcessingState({
          restoredState: { selectedId: 'AAA' } as any,
        })
      );
      store.dispatch(FileProcessingActions.resetState());

      const selected = await firstValueFrom(facade.selectedFileProcessing$);
      expect(selected).toBeUndefined();
    });
  });

  describe('uploadFileStatus$', () => {
    it('should emit null initially', async () => {
      const status = await firstValueFrom(facade.uploadFileStatus$);
      expect(status).toBeNull();
    });

    it('should emit Uploading after uploadFile action', async () => {
      const metadata: FileMetadata = { manufacturerId: '1', countries: [] };
      store.dispatch(FileProcessingActions.uploadFile({ file: new File([''], 'test.csv'), metadata }));

      const status = await firstValueFrom(facade.uploadFileStatus$);
      expect(status).toBe(UploadFileStatus.Uploading);
    });

    it('should emit Done after uploadFileSuccess action', async () => {
      store.dispatch(
        FileProcessingActions.uploadFileSuccess({
          response: { fileId: '1', status: FileJobStatus.Completed } as unknown as FileJob,
        })
      );

      const status = await firstValueFrom(facade.uploadFileStatus$);
      expect(status).toBe(UploadFileStatus.Done);
    });

    it('should emit Failed after uploadFileFailure action', async () => {
      store.dispatch(FileProcessingActions.uploadFileFailure({ error: 'Upload failed' }));

      const status = await firstValueFrom(facade.uploadFileStatus$);
      expect(status).toBe(UploadFileStatus.Failed);
    });

    it('should emit null after resetState', async () => {
      const metadata: FileMetadata = { manufacturerId: '1', countries: [] };
      store.dispatch(FileProcessingActions.uploadFile({ file: new File([''], 'test.csv'), metadata }));
      store.dispatch(FileProcessingActions.resetState());

      const status = await firstValueFrom(facade.uploadFileStatus$);
      expect(status).toBeNull();
    });
  });

  describe('uploadedFileId$', () => {
    it('should emit null initially', async () => {
      const fileId = await firstValueFrom(facade.uploadedFileId$);
      expect(fileId).toBeNull();
    });

    it('should emit the fileId after uploadFileSuccess', async () => {
      store.dispatch(
        FileProcessingActions.uploadFileSuccess({
          response: { fileId: 'abc-123', status: FileJobStatus.Completed } as unknown as FileJob,
        })
      );

      const fileId = await firstValueFrom(facade.uploadedFileId$);
      expect(fileId).toBe('abc-123');
    });

    it('should emit null after cancelUpload', async () => {
      store.dispatch(
        FileProcessingActions.uploadFileSuccess({
          response: { fileId: 'abc-123', status: FileJobStatus.Completed } as unknown as FileJob,
        })
      );
      store.dispatch(FileProcessingActions.cancelUpload());

      const fileId = await firstValueFrom(facade.uploadedFileId$);
      expect(fileId).toBeNull();
    });
  });

  describe('uploadFile()', () => {
    it('should dispatch uploadFile action with the provided file and metadata', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const metadata: FileMetadata = {
        manufacturerId: '1',
        priceEffectiveAt: '2026-01-01',
        countries: ['US'],
        currency: 'USD',
      };

      facade.uploadFile(file, metadata);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.uploadFile({ file, metadata }));
    });
  });

  describe('cancelUpload()', () => {
    it('should dispatch cancelUpload action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.cancelUpload();

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.cancelUpload());
    });
  });

  describe('deleteFile()', () => {
    it('should dispatch deleteFile action with the id from the store', () => {
      store.dispatch(
        FileProcessingActions.uploadFileSuccess({
          response: { fileId: 'abc-123', status: FileJobStatus.Completed } as unknown as FileJob,
        })
      );
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.deleteFile();

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.deleteFile({ id: 'abc-123' }));
    });

    it('should not dispatch deleteFile when uploadedFileId is null', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.deleteFile();

      expect(dispatchSpy).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: FileProcessingActions.deleteFile.type })
      );
    });
  });

  describe('getManufacturers()', () => {
    it('should dispatch loadManufacturers action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getManufacturers();

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.loadManufacturers());
    });
  });

  describe('saveFileMetadata()', () => {
    it('should dispatch saveFileMetadata action with the provided fileId and metadata', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId = 'file-123';
      const metadata: Partial<FileMetadata> = {
        manufacturerId: '1',
        priceEffectiveAt: '2026-01-01',
        countries: ['US'],
        currency: 'USD',
      };

      facade.saveFileMetadata(fileId, metadata);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.saveFileMetadata({ fileId, metadata }));
    });
  });

  describe('manufacturers$', () => {
    it('should emit empty array initially', async () => {
      const manufacturers = await firstValueFrom(facade.manufacturers$);

      expect(manufacturers).toEqual([]);
    });

    it('should emit manufacturers after loadManufacturersSuccess', async () => {
      const manufacturerList = [{ id: '1', name: 'Acme' }];
      store.dispatch(FileProcessingActions.loadManufacturersSuccess({ manufacturers: manufacturerList }));

      const manufacturers = await firstValueFrom(facade.manufacturers$);

      expect(manufacturers).toEqual(manufacturerList);
    });
  });

  describe('uploadFileSuccess$', () => {
    it('should emit when uploadFileSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.uploadFileSuccess$);

      store.dispatch(
        FileProcessingActions.uploadFileSuccess({
          response: { fileId: '1', fileName: 'report.xlsx' } as FileJob,
        })
      );
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.uploadFileSuccess.type);
    });
  });

  describe('uploadFileError$', () => {
    it('should emit null initially', async () => {
      const error = await firstValueFrom(facade.uploadFileError$);

      expect(error).toBeNull();
    });

    it('should emit the error message after uploadFileFailure', async () => {
      store.dispatch(FileProcessingActions.uploadFileFailure({ error: 'Upload failed' }));

      const error = await firstValueFrom(facade.uploadFileError$);

      expect(error).toBe('Upload failed');
    });

    it('should emit null after resetState', async () => {
      store.dispatch(FileProcessingActions.uploadFileFailure({ error: 'Upload failed' }));
      store.dispatch(FileProcessingActions.resetState());

      const error = await firstValueFrom(facade.uploadFileError$);

      expect(error).toBeNull();
    });
  });

  describe('fileProcessingJobs$', () => {
    it('should emit null initially', async () => {
      const jobs = await firstValueFrom(facade.fileProcessingJobs$);

      expect(jobs).toBeNull();
    });

    it('should emit jobs array after getFilesSuccess', async () => {
      const files = [{ id: '1' }, { id: '2' }] as any[];
      store.dispatch(FileProcessingActions.getFilesSuccess({ files }));

      const jobs = await firstValueFrom(facade.fileProcessingJobs$);

      expect(jobs).toEqual(files);
    });

    it('should emit empty array after getFilesFailure', async () => {
      store.dispatch(FileProcessingActions.getFilesFailure({ error: 'fetch error' }));

      const jobs = await firstValueFrom(facade.fileProcessingJobs$);

      expect(jobs).toEqual([]);
    });
  });

  describe('getFiles()', () => {
    it('should dispatch getFiles action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getFiles();

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.getFiles());
    });
  });

  describe('getFile()', () => {
    it('should dispatch getFile action with the provided fileId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      facade.getFile('file-123');

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.getFile({ fileId: 'file-123' }));
    });
  });

  describe('getTargetFields()', () => {
    it('should dispatch getTargetFields action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getTargetFields('file-123');

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.getTargetFields({ fileId: 'file-123' }));
    });
  });

  describe('getFileMapping()', () => {
    it('should dispatch getFileMapping action with the provided fileId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getFileMapping('file-456');

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.getFileMapping({ fileId: 'file-456' }));
    });
  });

  describe('clearFileMapping()', () => {
    it('should dispatch clearFileMapping action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.clearFileMapping();

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.clearFileMapping());
    });
  });

  describe('updateMappingRow()', () => {
    it('should dispatch updateMappingRow action with the provided index and changes', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const changes: Partial<MappingField> = { targetFields: ['FieldA'], origin: MappingOrigin.Manual };

      facade.updateMappingRow(0, changes);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.updateMappingRow({ index: 0, changes }));
    });
  });

  describe('targetFields$', () => {
    it('should emit empty array initially', async () => {
      const fields = await firstValueFrom(facade.targetFields$);

      expect(fields).toEqual([]);
    });

    it('should emit targetFields after getTargetFieldsSuccess', async () => {
      const targetFields = [{ name: 'ProductName', dataType: 'string', required: true }];
      store.dispatch(FileProcessingActions.getTargetFieldsSuccess({ targetFields }));

      const fields = await firstValueFrom(facade.targetFields$);

      expect(fields).toEqual(targetFields);
    });
  });

  describe('fileMapping$', () => {
    it('should emit null initially', async () => {
      const mapping = await firstValueFrom(facade.fileMapping$);

      expect(mapping).toBeNull();
    });

    it('should emit fileMapping after getFileMappingSuccess', async () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      store.dispatch(FileProcessingActions.getFileMappingSuccess({ fileMapping }));

      const mapping = await firstValueFrom(facade.fileMapping$);

      expect(mapping).toEqual(fileMapping);
    });
  });

  describe('originalFileMapping$', () => {
    it('should emit null initially', async () => {
      const mapping = await firstValueFrom(facade.originalFileMapping$);

      expect(mapping).toBeNull();
    });

    it('should emit originalFileMapping after getFileMappingSuccess', async () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      store.dispatch(FileProcessingActions.getFileMappingSuccess({ fileMapping }));

      const mapping = await firstValueFrom(facade.originalFileMapping$);

      expect(mapping).toEqual(fileMapping);
    });

    it('should not change when updateMappingRow is dispatched', async () => {
      const fileMapping = {
        fileId: 'f1',
        mappings: [
          {
            sourceField: 'S',
            sampleValues: [],
            targetFields: [],
            ignored: false,
            origin: null,
            suggestedTargetFields: [],
          },
        ],
      } as any;
      store.dispatch(FileProcessingActions.getFileMappingSuccess({ fileMapping }));
      store.dispatch(FileProcessingActions.updateMappingRow({ index: 0, changes: { targetFields: ['Changed'] } }));

      const mapping = await firstValueFrom(facade.originalFileMapping$);

      expect(mapping!.mappings[0].targetFields).toEqual([]);
    });
  });

  describe('mappingStatusCounts$', () => {
    it('should emit initial zero counts', async () => {
      const counts = await firstValueFrom(facade.mappingStatusCounts$);

      expect(counts).toEqual({ mapped: 0, unmapped: 0, ignored: 0 });
    });

    it('should reflect counts derived from fileMapping after getFileMappingSuccess', async () => {
      const fileMapping = {
        fileId: 'f1',
        mappings: [
          {
            sourceField: 'S1',
            sampleValues: [],
            targetFields: ['FieldA'],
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
          {
            sourceField: 'S3',
            sampleValues: [],
            targetFields: [],
            ignored: true,
            origin: null,
            suggestedTargetFields: [],
          },
        ],
      };
      store.dispatch(FileProcessingActions.getFileMappingSuccess({ fileMapping }));

      const result = await firstValueFrom(facade.mappingStatusCounts$);

      expect(result).toEqual({ mapped: 1, unmapped: 1, ignored: 1 });
    });

    it('should update counts after updateMappingRow', async () => {
      const fileMapping = {
        fileId: 'f1',
        mappings: [
          {
            sourceField: 'S1',
            sampleValues: [],
            targetFields: [],
            ignored: false,
            origin: null,
            suggestedTargetFields: [],
          },
        ],
      };
      store.dispatch(FileProcessingActions.getFileMappingSuccess({ fileMapping }));
      store.dispatch(FileProcessingActions.updateMappingRow({ index: 0, changes: { targetFields: ['FieldA'] } }));

      const result = await firstValueFrom(facade.mappingStatusCounts$);

      expect(result).toEqual({ mapped: 1, unmapped: 0, ignored: 0 });
    });
  });

  describe('unmappedRequiredFields$', () => {
    it('should emit empty array initially', async () => {
      const fields = await firstValueFrom(facade.unmappedRequiredFields$);

      expect(fields).toEqual([]);
    });

    it('should emit required fields not yet mapped', async () => {
      const targetFields: TargetField[] = [
        { name: 'ProductName', required: true },
        { name: 'Price', required: false },
      ];
      store.dispatch(FileProcessingActions.getTargetFieldsSuccess({ targetFields }));
      store.dispatch(
        FileProcessingActions.getFileMappingSuccess({
          fileMapping: {
            fileId: 'f1',
            mappings: [
              {
                sourceField: 'S1',
                sampleValues: [],
                targetFields: [],
                ignored: false,
                origin: null,
                suggestedTargetFields: [],
              },
            ],
          },
        })
      );

      const fields = await firstValueFrom(facade.unmappedRequiredFields$);

      expect(fields).toEqual([{ name: 'ProductName', required: true }]);
    });

    it('should emit empty array when all required fields are mapped', async () => {
      const targetFields: TargetField[] = [{ name: 'ProductName', required: true }];
      store.dispatch(FileProcessingActions.getTargetFieldsSuccess({ targetFields }));
      store.dispatch(
        FileProcessingActions.getFileMappingSuccess({
          fileMapping: {
            fileId: 'f1',
            mappings: [
              {
                sourceField: 'S1',
                sampleValues: [],
                targetFields: ['ProductName'],
                ignored: false,
                origin: null,
                suggestedTargetFields: [],
              },
            ],
          },
        })
      );

      const fields = await firstValueFrom(facade.unmappedRequiredFields$);

      expect(fields).toEqual([]);
    });
  });

  describe('getCalculations()', () => {
    it('should dispatch getCalculations action with the provided fileId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId = 'test-file-123';

      facade.getCalculations(fileId);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.getCalculations({ fileId }));
    });
  });

  describe('calculations$', () => {
    it('should emit empty array initially', async () => {
      const rows = await firstValueFrom(facade.calculations$);
      expect(rows).toEqual([]);
    });

    it('should annotate calculations with isPrimaryKey flag based on store state', async () => {
      const mockCalculations = [
        { targetField: 'UPC', dataType: 'String', formula: null, sourceFields: [] },
        { targetField: 'GTIN', dataType: 'String', formula: null, sourceFields: [] },
      ];
      store.dispatch(
        FileProcessingActions.getCalculationsSuccess({
          calculations: mockCalculations,
          primaryKeyTargetFields: ['UPC'],
        })
      );

      const rows = await firstValueFrom(facade.calculations$);
      expect(rows).toHaveLength(2);
      expect(rows[0]).toMatchObject({ targetField: 'UPC', isPrimaryKey: true });
      expect(rows[1]).toMatchObject({ targetField: 'GTIN', isPrimaryKey: false });
    });
  });

  describe('primaryKeyTargetFields$', () => {
    it('should emit empty array initially', async () => {
      const pkFields = await firstValueFrom(facade.primaryKeyTargetFields$);
      expect(pkFields).toEqual([]);
    });

    it('should emit pk fields after togglePrimaryKeyTargetField action', async () => {
      store.dispatch(FileProcessingActions.togglePrimaryKeyTargetField({ targetField: 'UPC' }));

      const pkFields = await firstValueFrom(facade.primaryKeyTargetFields$);
      expect(pkFields).toEqual(['UPC']);
    });
  });

  describe('togglePrimaryKey()', () => {
    it('should dispatch togglePrimaryKeyTargetField action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.togglePrimaryKey('UPC');

      expect(dispatchSpy).toHaveBeenCalledWith(
        FileProcessingActions.togglePrimaryKeyTargetField({ targetField: 'UPC' })
      );
    });
  });

  describe('confirmTransformation()', () => {
    it('should dispatch confirmTransformation action with the provided fileId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId = 'test-file-789';

      facade.confirmTransformation(fileId);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.confirmTransformation({ fileId }));
    });

    it('should dispatch confirmTransformation action when called multiple times', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId1 = 'file-1';
      const fileId2 = 'file-2';

      facade.confirmTransformation(fileId1);
      facade.confirmTransformation(fileId2);

      expect(dispatchSpy).toHaveBeenCalledTimes(2);
      expect(dispatchSpy).toHaveBeenNthCalledWith(1, FileProcessingActions.confirmTransformation({ fileId: fileId1 }));
      expect(dispatchSpy).toHaveBeenNthCalledWith(2, FileProcessingActions.confirmTransformation({ fileId: fileId2 }));
    });
  });

  describe('fileProcessingJob$', () => {
    it('should emit null initially', async () => {
      const job = await firstValueFrom(facade.fileProcessingJob$);

      expect(job).toBeNull();
    });

    it('should emit the job after getFileSuccess', async () => {
      const file = { fileId: 'file-123', fileName: 'report.xlsx' } as FileJob;
      store.dispatch(FileProcessingActions.getFileSuccess({ file }));

      const job = await firstValueFrom(facade.fileProcessingJob$);

      expect(job).toEqual(file);
    });
  });

  describe('hasMappingChanged$', () => {
    it('should emit false initially when fileMapping and originalFileMapping are both null', async () => {
      const changed = await firstValueFrom(facade.hasMappingChanged$);

      expect(changed).toBe(false);
    });

    it('should emit false when fileMapping equals originalFileMapping reference', async () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      store.dispatch(FileProcessingActions.getFileMappingSuccess({ fileMapping }));

      const changed = await firstValueFrom(facade.hasMappingChanged$);

      expect(changed).toBe(false);
    });

    it('should emit true after updateMappingRow changes the fileMapping reference', async () => {
      const fileMapping = {
        fileId: 'f1',
        mappings: [
          {
            sourceField: 'S1',
            sampleValues: [],
            targetFields: [],
            ignored: false,
            origin: null,
            suggestedTargetFields: [],
          },
        ],
      } as any;
      store.dispatch(FileProcessingActions.getFileMappingSuccess({ fileMapping }));
      store.dispatch(FileProcessingActions.updateMappingRow({ index: 0, changes: { targetFields: ['FieldA'] } }));

      const changed = await firstValueFrom(facade.hasMappingChanged$);

      expect(changed).toBe(true);
    });
  });

  describe('saveFileMapping()', () => {
    it('should dispatch saveFileMapping action with the current fileMapping when it is not null', () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      store.dispatch(FileProcessingActions.getFileMappingSuccess({ fileMapping }));
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.saveFileMapping();

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.saveFileMapping({ fileMapping }));
    });

    it('should not dispatch saveFileMapping when fileMapping is null', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.saveFileMapping();

      expect(dispatchSpy).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: FileProcessingActions.saveFileMapping.type })
      );
    });
  });

  describe('saveAndConfirmFileMapping()', () => {
    it('should dispatch saveAndConfirmFileMapping action with the current fileMapping when it is not null', () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      store.dispatch(FileProcessingActions.getFileMappingSuccess({ fileMapping }));
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.saveAndConfirmFileMapping();

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.saveAndConfirmFileMapping({ fileMapping }));
    });

    it('should not dispatch saveAndConfirmFileMapping when fileMapping is null', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.saveAndConfirmFileMapping();

      expect(dispatchSpy).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: FileProcessingActions.saveAndConfirmFileMapping.type })
      );
    });
  });

  describe('saveFileMappingSuccess$', () => {
    it('should emit when saveFileMappingSuccess action is dispatched', async () => {
      const fileMapping = { fileId: 'f1', mappings: [] } as any;
      const emitPromise = firstValueFrom(facade.saveFileMappingSuccess$);

      store.dispatch(FileProcessingActions.saveFileMappingSuccess({ fileMapping }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.saveFileMappingSuccess.type);
    });
  });

  describe('saveFileMappingFailure$', () => {
    it('should emit when saveFileMappingFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.saveFileMappingFailure$);

      store.dispatch(FileProcessingActions.saveFileMappingFailure({ error: 'Save failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.saveFileMappingFailure.type);
      expect(result.error).toBe('Save failed');
    });
  });

  describe('confirmSaveFileMappingSuccess$', () => {
    it('should emit when confirmSaveFileMappingSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.confirmSaveFileMappingSuccess$);

      store.dispatch(FileProcessingActions.confirmSaveFileMappingSuccess());
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.confirmSaveFileMappingSuccess.type);
    });
  });

  describe('confirmSaveFileMappingFailure$', () => {
    it('should emit when confirmSaveFileMappingFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.confirmSaveFileMappingFailure$);

      store.dispatch(FileProcessingActions.confirmSaveFileMappingFailure({ error: 'Confirm failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.confirmSaveFileMappingFailure.type);
      expect(result.error).toBe('Confirm failed');
    });
  });

  describe('confirmComparison()', () => {
    it('should dispatch confirmComparison action with the provided fileId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId = 'test-file-comparison-123';

      facade.confirmComparison(fileId);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.confirmComparison({ fileId }));
    });

    it('should dispatch confirmComparison action when called multiple times', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId1 = 'file-1';
      const fileId2 = 'file-2';

      facade.confirmComparison(fileId1);
      facade.confirmComparison(fileId2);

      expect(dispatchSpy).toHaveBeenCalledTimes(2);
      expect(dispatchSpy).toHaveBeenNthCalledWith(1, FileProcessingActions.confirmComparison({ fileId: fileId1 }));
      expect(dispatchSpy).toHaveBeenNthCalledWith(2, FileProcessingActions.confirmComparison({ fileId: fileId2 }));
    });
  });

  describe('comparisonApproved$', () => {
    it('should emit false initially', async () => {
      const value = await firstValueFrom(facade.comparisonApproved$);
      expect(value).toBe(false);
    });

    it('should emit true after dispatchComparisonApproved is called', async () => {
      facade.dispatchComparisonApproved();

      const value = await firstValueFrom(facade.comparisonApproved$);
      expect(value).toBe(true);
    });

    it('should emit false after clearComparisonApproved is called', async () => {
      facade.dispatchComparisonApproved();
      facade.clearComparisonApproved();

      const value = await firstValueFrom(facade.comparisonApproved$);
      expect(value).toBe(false);
    });

    it('should replay the latest value to new subscribers', async () => {
      facade.dispatchComparisonApproved();

      const value = await firstValueFrom(facade.comparisonApproved$);
      expect(value).toBe(true);
    });
  });

  describe('dispatchComparisonApproved()', () => {
    it('should set comparisonApproved$ to true when called', async () => {
      facade.dispatchComparisonApproved();

      const value = await firstValueFrom(facade.comparisonApproved$);
      expect(value).toBe(true);
    });

    it('should set comparisonApproved$ to true when called multiple times', async () => {
      facade.dispatchComparisonApproved();
      facade.dispatchComparisonApproved();

      const value = await firstValueFrom(facade.comparisonApproved$);
      expect(value).toBe(true);
    });
  });

  describe('clearComparisonApproved()', () => {
    it('should set comparisonApproved$ back to false', async () => {
      facade.dispatchComparisonApproved();
      facade.clearComparisonApproved();

      const value = await firstValueFrom(facade.comparisonApproved$);
      expect(value).toBe(false);
    });

    it('should be idempotent when called without prior dispatchComparisonApproved', async () => {
      facade.clearComparisonApproved();

      const value = await firstValueFrom(facade.comparisonApproved$);
      expect(value).toBe(false);
    });
  });

  describe('pendingCalculationFields$', () => {
    it('should emit empty array initially', async () => {
      const fields = await firstValueFrom(facade.pendingCalculationFields$);

      expect(fields).toEqual([]);
    });

    it('should emit the fields set via setPendingCalculationFields', async () => {
      facade.setPendingCalculationFields(['GTIN', 'UPC']);

      const fields = await firstValueFrom(facade.pendingCalculationFields$);

      expect(fields).toEqual(['GTIN', 'UPC']);
    });

    it('should replay the latest value to new subscribers', async () => {
      facade.setPendingCalculationFields(['FIELD_A']);

      const fields = await firstValueFrom(facade.pendingCalculationFields$);

      expect(fields).toEqual(['FIELD_A']);
    });
  });

  describe('setPendingCalculationFields()', () => {
    it('should update pendingCalculationFields$ with the provided fields', async () => {
      facade.setPendingCalculationFields(['GTIN', 'UPC', 'PRICE']);

      const fields = await firstValueFrom(facade.pendingCalculationFields$);

      expect(fields).toEqual(['GTIN', 'UPC', 'PRICE']);
    });

    it('should replace previous fields when called again', async () => {
      facade.setPendingCalculationFields(['GTIN']);
      facade.setPendingCalculationFields(['UPC', 'PRICE']);

      const fields = await firstValueFrom(facade.pendingCalculationFields$);

      expect(fields).toEqual(['UPC', 'PRICE']);
    });

    it('should set pendingCalculationFields$ to empty array when called with empty array', async () => {
      facade.setPendingCalculationFields(['GTIN']);
      facade.setPendingCalculationFields([]);

      const fields = await firstValueFrom(facade.pendingCalculationFields$);

      expect(fields).toEqual([]);
    });
  });

  describe('downloadTransformationErrorReport()', () => {
    it('should dispatch downloadTransformationErrorReport action with the provided fileId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId = 'test-file-456';

      facade.downloadTransformationErrorReport(fileId);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.downloadTransformationErrorReport({ fileId }));
    });

    it('should dispatch downloadTransformationErrorReport action when called multiple times', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId1 = 'file-1';
      const fileId2 = 'file-2';

      facade.downloadTransformationErrorReport(fileId1);
      facade.downloadTransformationErrorReport(fileId2);

      expect(dispatchSpy).toHaveBeenCalledTimes(2);
      expect(dispatchSpy).toHaveBeenNthCalledWith(
        1,
        FileProcessingActions.downloadTransformationErrorReport({ fileId: fileId1 })
      );
      expect(dispatchSpy).toHaveBeenNthCalledWith(
        2,
        FileProcessingActions.downloadTransformationErrorReport({ fileId: fileId2 })
      );
    });
  });

  describe('downloadTransformationErrorReportSuccess$', () => {
    it('should emit when downloadTransformationErrorReportSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.downloadTransformationErrorReportSuccess$);

      store.dispatch(FileProcessingActions.downloadTransformationErrorReportSuccess());
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.downloadTransformationErrorReportSuccess.type);
    });
  });

  describe('downloadTransformationErrorReportFailure$', () => {
    it('should emit when downloadTransformationErrorReportFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.downloadTransformationErrorReportFailure$);

      store.dispatch(FileProcessingActions.downloadTransformationErrorReportFailure({ error: 'Download failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.downloadTransformationErrorReportFailure.type);
      expect(result.error).toBe('Download failed');
    });
  });

  describe('getComparisonResultsSuccess$', () => {
    it('should emit when getComparisonResultsSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.getComparisonResultsSuccess$);

      store.dispatch(FileProcessingActions.getComparisonResultsSuccess({ results: { fileId: 'f1' } as any }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.getComparisonResultsSuccess.type);
    });
  });

  describe('getComparisonResultsFailure$', () => {
    it('should emit when getComparisonResultsFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.getComparisonResultsFailure$);

      store.dispatch(FileProcessingActions.getComparisonResultsFailure({ error: 'Load failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.getComparisonResultsFailure.type);
      expect(result.error).toBe('Load failed');
    });
  });

  describe('confirmTransformationSuccess$', () => {
    it('should emit when confirmTransformationSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.confirmTransformationSuccess$);

      store.dispatch(FileProcessingActions.confirmTransformationSuccess());
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.confirmTransformationSuccess.type);
    });
  });

  describe('confirmTransformationFailure$', () => {
    it('should emit when confirmTransformationFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.confirmTransformationFailure$);

      store.dispatch(FileProcessingActions.confirmTransformationFailure({ error: 'Transformation failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.confirmTransformationFailure.type);
      expect(result.error).toBe('Transformation failed');
    });
  });

  describe('confirmComparisonSuccess$', () => {
    it('should emit when confirmComparisonSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.confirmComparisonSuccess$);

      store.dispatch(FileProcessingActions.confirmComparisonSuccess());
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.confirmComparisonSuccess.type);
    });
  });

  describe('confirmComparisonFailure$', () => {
    it('should emit when confirmComparisonFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.confirmComparisonFailure$);

      store.dispatch(FileProcessingActions.confirmComparisonFailure({ error: 'Comparison failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.confirmComparisonFailure.type);
      expect(result.error).toBe('Comparison failed');
    });
  });

  describe('comparisonResults$', () => {
    it('should emit null initially', async () => {
      const results = await firstValueFrom(facade.comparisonResults$);

      expect(results).toBeNull();
    });

    it('should emit comparison results after getComparisonResultsSuccess', async () => {
      const mockResults = { fileId: 'file-123' } as any;
      store.dispatch(FileProcessingActions.getComparisonResultsSuccess({ results: mockResults }));

      const results = await firstValueFrom(facade.comparisonResults$);

      expect(results).toEqual(mockResults);
    });

    it('should emit null after getComparisonResultsFailure', async () => {
      store.dispatch(FileProcessingActions.getComparisonResultsSuccess({ results: { fileId: 'f1' } as any }));
      store.dispatch(FileProcessingActions.getComparisonResultsFailure({ error: 'Load failed' }));

      const results = await firstValueFrom(facade.comparisonResults$);

      expect(results).toBeNull();
    });
  });

  describe('loadComparisonResults()', () => {
    it('should dispatch getComparisonResults action with provided params', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.loadComparisonResults('file-123', 1, 20);

      expect(dispatchSpy).toHaveBeenCalledWith(
        FileProcessingActions.getComparisonResults({
          fileId: 'file-123',
          pageNumber: 1,
          pageSize: 20,
          status: undefined,
        })
      );
    });

    it('should dispatch getComparisonResults action with status when provided', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.loadComparisonResults('file-123', 2, 10, 'Updated');

      expect(dispatchSpy).toHaveBeenCalledWith(
        FileProcessingActions.getComparisonResults({
          fileId: 'file-123',
          pageNumber: 2,
          pageSize: 10,
          status: 'Updated',
        })
      );
    });
  });

  describe('downloadRawFile()', () => {
    it('should dispatch downloadRawFile action with provided fileId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      facade.downloadRawFile('file-uuid-123');
      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.downloadRawFile({ fileId: 'file-uuid-123' }));
    });
  });

  describe('downloadRawFileSuccess$', () => {
    it('should emit when downloadRawFileSuccess action is dispatched', async () => {
      const emitted: unknown[] = [];
      facade.downloadRawFileSuccess$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.downloadRawFileSuccess());
      expect(emitted.length).toBe(1);
    });

    it('should not emit when an unrelated action is dispatched', async () => {
      const emitted: unknown[] = [];
      facade.downloadRawFileSuccess$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.getFiles());
      expect(emitted.length).toBe(0);
    });
  });

  describe('downloadRawFileFailure$', () => {
    it('should emit the error payload when downloadRawFileFailure action is dispatched', async () => {
      const emitted: unknown[] = [];
      facade.downloadRawFileFailure$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.downloadRawFileFailure({ error: 'Network error' }));
      expect(emitted.length).toBe(1);
      expect((emitted[0] as any).error).toBe('Network error');
    });

    it('should not emit when an unrelated action is dispatched', async () => {
      const emitted: unknown[] = [];
      facade.downloadRawFileFailure$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.getFiles());
      expect(emitted.length).toBe(0);
    });
  });

  describe('getCalculationChanges()', () => {
    it('should dispatch getCalculationChanges action with the provided fileId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId = 'test-file-123';

      facade.getCalculationChanges(fileId);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.getCalculationChanges({ fileId }));
    });

    it('should dispatch getCalculationChanges action when called multiple times', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId1 = 'file-1';
      const fileId2 = 'file-2';

      facade.getCalculationChanges(fileId1);
      facade.getCalculationChanges(fileId2);

      expect(dispatchSpy).toHaveBeenCalledTimes(2);
      expect(dispatchSpy).toHaveBeenNthCalledWith(1, FileProcessingActions.getCalculationChanges({ fileId: fileId1 }));
      expect(dispatchSpy).toHaveBeenNthCalledWith(2, FileProcessingActions.getCalculationChanges({ fileId: fileId2 }));
    });
  });

  describe('calculationChanges$', () => {
    it('should emit null initially', async () => {
      const changes = await firstValueFrom(facade.calculationChanges$);

      expect(changes).toBeNull();
    });

    it('should emit calculation changes after getCalculationChangesSuccess', async () => {
      const mockChanges: CalculationChangesResponse = {
        hasChanges: true,
        fileId: 'file-123',
        primaryKeyChanges: [{ previousPrimaryKeys: ['OldPK'], newPrimaryKey: ['NewPK'] }],
        mappingChanges: [],
        calculationChanges: [],
      };
      store.dispatch(FileProcessingActions.getCalculationChangesSuccess({ changes: mockChanges }));

      const changes = await firstValueFrom(facade.calculationChanges$);

      expect(changes).toEqual(mockChanges);
    });

    it('should emit changes with all change types populated', async () => {
      const mockChanges: CalculationChangesResponse = {
        hasChanges: true,
        fileId: 'file-456',
        primaryKeyChanges: [{ previousPrimaryKeys: ['PK1'], newPrimaryKey: ['PK2'] }],
        mappingChanges: [{ sourceField: 'Source', previousTargetFields: ['Old'], newTargetFields: ['New'] }],
        calculationChanges: [{ targetField: 'Field', previousFormula: 'OldFormula', newFormula: 'NewFormula' }],
      };
      store.dispatch(FileProcessingActions.getCalculationChangesSuccess({ changes: mockChanges }));

      const changes = await firstValueFrom(facade.calculationChanges$);

      expect(changes?.primaryKeyChanges.length).toBe(1);
      expect(changes?.mappingChanges.length).toBe(1);
      expect(changes?.calculationChanges.length).toBe(1);
    });
  });

  describe('getCalculationChangesSuccess$', () => {
    it('should emit when getCalculationChangesSuccess action is dispatched', async () => {
      const mockChanges: CalculationChangesResponse = {
        hasChanges: false,
        fileId: 'file-789',
        primaryKeyChanges: [],
        mappingChanges: [],
        calculationChanges: [],
      };
      const emitPromise = firstValueFrom(facade.getCalculationChangesSuccess$);

      store.dispatch(FileProcessingActions.getCalculationChangesSuccess({ changes: mockChanges }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.getCalculationChangesSuccess.type);
      expect(result.changes).toEqual(mockChanges);
    });

    it('should not emit when an unrelated action is dispatched', async () => {
      const emitted: unknown[] = [];
      facade.getCalculationChangesSuccess$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.getFiles());

      expect(emitted.length).toBe(0);
    });
  });

  describe('getCalculationChangesFailure$', () => {
    it('should emit when getCalculationChangesFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.getCalculationChangesFailure$);

      store.dispatch(FileProcessingActions.getCalculationChangesFailure({ error: 'Failed to load changes' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.getCalculationChangesFailure.type);
      expect(result.error).toBe('Failed to load changes');
    });

    it('should not emit when an unrelated action is dispatched', async () => {
      const emitted: unknown[] = [];
      facade.getCalculationChangesFailure$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.getFiles());

      expect(emitted.length).toBe(0);
    });
  });

  describe('addCalculationRow()', () => {
    it('should dispatch addCalculationRow action with the provided calculation', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const calculation: FileCalculation = {
        targetField: 'UPC',
        dataType: 'String',
        formula: 'CONCAT(A, B)',
        sourceFields: [],
      };

      facade.addCalculationRow(calculation);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.addCalculationRow({ calculation }));
    });
  });

  describe('removeCalculationRow()', () => {
    it('should dispatch removeCalculationRow action with the provided targetField', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const targetField = 'UPC';

      facade.removeCalculationRow(targetField);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.removeCalculationRow({ targetField }));
    });
  });

  describe('updateCalculationFormula()', () => {
    it('should dispatch updateCalculationFormula action with the provided targetField and formula', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const targetField = 'UPC';
      const formula = 'CONCAT(A, B)';

      facade.updateCalculationFormula(targetField, formula);

      expect(dispatchSpy).toHaveBeenCalledWith(
        FileProcessingActions.updateCalculationFormula({ targetField, formula })
      );
    });

    it('should dispatch updateCalculationFormula action with null formula when clearing', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const targetField = 'UPC';

      facade.updateCalculationFormula(targetField, null);

      expect(dispatchSpy).toHaveBeenCalledWith(
        FileProcessingActions.updateCalculationFormula({ targetField, formula: null })
      );
    });
  });

  describe('saveCalculations()', () => {
    it('should dispatch saveCalculations action with calculations and primary key fields from store', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const calculations: FileCalculation[] = [
        { targetField: 'UPC', dataType: 'String', formula: 'CONCAT(A, B)', sourceFields: [] },
        { targetField: 'GTIN', dataType: 'String', formula: null, sourceFields: [] },
      ];
      store.dispatch(FileProcessingActions.getCalculationsSuccess({ calculations, primaryKeyTargetFields: ['UPC'] }));
      dispatchSpy.mockClear();

      facade.saveCalculations('file-123');

      expect(dispatchSpy).toHaveBeenCalledWith(
        FileProcessingActions.saveCalculations({
          fileId: 'file-123',
          calculations,
          primaryKeyTargetFields: ['UPC'],
        })
      );
    });

    it('should filter out excluded fields from calculations and primary key fields', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const calculations: FileCalculation[] = [
        { targetField: 'UPC', dataType: 'String', formula: 'CONCAT(A, B)', sourceFields: [] },
        { targetField: 'GTIN', dataType: 'String', formula: null, sourceFields: [] },
      ];
      store.dispatch(
        FileProcessingActions.getCalculationsSuccess({ calculations, primaryKeyTargetFields: ['UPC', 'GTIN'] })
      );
      dispatchSpy.mockClear();

      facade.saveCalculations('file-123', ['GTIN']);

      expect(dispatchSpy).toHaveBeenCalledWith(
        FileProcessingActions.saveCalculations({
          fileId: 'file-123',
          calculations: [{ targetField: 'UPC', dataType: 'String', formula: 'CONCAT(A, B)', sourceFields: [] }],
          primaryKeyTargetFields: ['UPC'],
        })
      );
    });

    it('should include added calculation rows when saving', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const calculations: FileCalculation[] = [
        { targetField: 'UPC', dataType: 'String', formula: 'CONCAT(A, B)', sourceFields: [] },
      ];
      const addedCalculation: FileCalculation = {
        targetField: 'NewField',
        dataType: 'String',
        formula: null,
        sourceFields: [],
      };
      store.dispatch(FileProcessingActions.getCalculationsSuccess({ calculations, primaryKeyTargetFields: ['UPC'] }));
      store.dispatch(FileProcessingActions.addCalculationRow({ calculation: addedCalculation }));
      dispatchSpy.mockClear();

      facade.saveCalculations('file-123');

      expect(dispatchSpy).toHaveBeenCalledWith(
        FileProcessingActions.saveCalculations({
          fileId: 'file-123',
          calculations: [...calculations, addedCalculation],
          primaryKeyTargetFields: ['UPC'],
        })
      );
    });
  });

  describe('confirmCalculations()', () => {
    it('should dispatch confirmCalculations action with the provided fileId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId = 'test-file-789';

      facade.confirmCalculations(fileId);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.confirmCalculations({ fileId }));
    });
  });

  describe('saveCalculationsSuccess$', () => {
    it('should emit when saveCalculationsSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.saveCalculationsSuccess$);

      store.dispatch(FileProcessingActions.saveCalculationsSuccess());
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.saveCalculationsSuccess.type);
    });
  });

  describe('saveCalculationsFailure$', () => {
    it('should emit when saveCalculationsFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.saveCalculationsFailure$);

      store.dispatch(FileProcessingActions.saveCalculationsFailure({ error: 'Save failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.saveCalculationsFailure.type);
      expect(result.error).toBe('Save failed');
    });
  });

  describe('confirmCalculationsSuccess$', () => {
    it('should emit when confirmCalculationsSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.confirmCalculationsSuccess$);

      store.dispatch(FileProcessingActions.confirmCalculationsSuccess());
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.confirmCalculationsSuccess.type);
    });
  });

  describe('confirmCalculationsFailure$', () => {
    it('should emit when confirmCalculationsFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.confirmCalculationsFailure$);

      store.dispatch(FileProcessingActions.confirmCalculationsFailure({ error: 'Confirm failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.confirmCalculationsFailure.type);
      expect(result.error).toBe('Confirm failed');
    });
  });

  describe('users$', () => {
    const mockUsers: User[] = [{ userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' }];

    it('should emit empty array initially', async () => {
      const result = await firstValueFrom(facade.users$);
      expect(result).toEqual([]);
    });

    it('should emit users after loadUsersSuccess', async () => {
      store.dispatch(FileProcessingActions.loadUsersSuccess({ users: mockUsers }));
      const result = await firstValueFrom(facade.users$);
      expect(result).toEqual(mockUsers);
    });
  });

  describe('loadUsers()', () => {
    it('should dispatch loadUsers action', async () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      facade.loadUsers();
      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.loadUsers());
    });
  });

  describe('deleteBusinessRule()', () => {
    it('should dispatch deleteBusinessRule action with the provided fileId, targetField, and formula', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const fileId = 'file-123';
      const targetField = 'UPC';
      const formula = 'CONCAT(A, B)';

      facade.deleteBusinessRule(fileId, targetField, formula);

      expect(dispatchSpy).toHaveBeenCalledWith(
        FileProcessingActions.deleteBusinessRule({ fileId, targetField, formula })
      );
    });
  });

  describe('deleteBusinessRuleSuccess$', () => {
    it('should emit when deleteBusinessRuleSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.deleteBusinessRuleSuccess$);

      store.dispatch(FileProcessingActions.deleteBusinessRuleSuccess());
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.deleteBusinessRuleSuccess.type);
    });

    it('should not emit when an unrelated action is dispatched', () => {
      const emitted: unknown[] = [];
      facade.deleteBusinessRuleSuccess$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.getFiles());

      expect(emitted.length).toBe(0);
    });
  });

  describe('deleteBusinessRuleFailure$', () => {
    it('should emit when deleteBusinessRuleFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.deleteBusinessRuleFailure$);

      store.dispatch(FileProcessingActions.deleteBusinessRuleFailure({ error: 'Delete failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.deleteBusinessRuleFailure.type);
      expect(result.error).toBe('Delete failed');
    });

    it('should not emit when an unrelated action is dispatched', () => {
      const emitted: unknown[] = [];
      facade.deleteBusinessRuleFailure$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.getFiles());

      expect(emitted.length).toBe(0);
    });
  });

  describe('isFormulaValidating$', () => {
    it('should emit false initially', async () => {
      const result = await firstValueFrom(facade.isFormulaValidating$);

      expect(result).toBe(false);
    });

    it('should emit true when validateFormula action is dispatched', async () => {
      store.dispatch(FileProcessingActions.validateFormula({ formula: 'A + B', sourceFields: ['A', 'B'] }));

      const result = await firstValueFrom(facade.isFormulaValidating$);

      expect(result).toBe(true);
    });

    it('should emit false after validateFormulaSuccess', async () => {
      store.dispatch(FileProcessingActions.validateFormula({ formula: 'A + B', sourceFields: ['A', 'B'] }));
      store.dispatch(FileProcessingActions.validateFormulaSuccess({ isValid: true, errorMessage: null }));

      const result = await firstValueFrom(facade.isFormulaValidating$);

      expect(result).toBe(false);
    });
  });

  describe('isFormulaValid$', () => {
    it('should emit false initially', async () => {
      const result = await firstValueFrom(facade.isFormulaValid$);

      expect(result).toBe(false);
    });

    it('should emit true after validateFormulaSuccess with valid formula', async () => {
      store.dispatch(FileProcessingActions.validateFormulaSuccess({ isValid: true, errorMessage: null }));

      const result = await firstValueFrom(facade.isFormulaValid$);

      expect(result).toBe(true);
    });

    it('should emit false after validateFormulaSuccess with invalid formula', async () => {
      store.dispatch(FileProcessingActions.validateFormulaSuccess({ isValid: false, errorMessage: 'Invalid syntax' }));

      const result = await firstValueFrom(facade.isFormulaValid$);

      expect(result).toBe(false);
    });

    it('should emit false after resetFormulaValidation', async () => {
      store.dispatch(FileProcessingActions.validateFormulaSuccess({ isValid: true, errorMessage: null }));
      store.dispatch(FileProcessingActions.resetFormulaValidation());

      const result = await firstValueFrom(facade.isFormulaValid$);

      expect(result).toBe(false);
    });
  });

  describe('formulaValidationError$', () => {
    it('should emit null initially', async () => {
      const result = await firstValueFrom(facade.formulaValidationError$);

      expect(result).toBeNull();
    });

    it('should emit error message after validateFormulaSuccess with error', async () => {
      store.dispatch(
        FileProcessingActions.validateFormulaSuccess({ isValid: false, errorMessage: 'Unknown field: X' })
      );

      const result = await firstValueFrom(facade.formulaValidationError$);

      expect(result).toBe('Unknown field: X');
    });

    it('should emit error message after validateFormulaFailure', async () => {
      store.dispatch(FileProcessingActions.validateFormulaFailure({ error: 'Service unavailable' }));

      const result = await firstValueFrom(facade.formulaValidationError$);

      expect(result).toBe('Service unavailable');
    });

    it('should emit null after resetFormulaValidation', async () => {
      store.dispatch(FileProcessingActions.validateFormulaFailure({ error: 'Some error' }));
      store.dispatch(FileProcessingActions.resetFormulaValidation());

      const result = await firstValueFrom(facade.formulaValidationError$);

      expect(result).toBeNull();
    });
  });

  describe('validateFormulaSuccess$', () => {
    it('should emit when validateFormulaSuccess action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.validateFormulaSuccess$);

      store.dispatch(FileProcessingActions.validateFormulaSuccess({ isValid: true, errorMessage: null }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.validateFormulaSuccess.type);
    });

    it('should not emit when an unrelated action is dispatched', () => {
      const emitted: unknown[] = [];
      facade.validateFormulaSuccess$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.getFiles());

      expect(emitted.length).toBe(0);
    });
  });

  describe('validateFormulaFailure$', () => {
    it('should emit when validateFormulaFailure action is dispatched', async () => {
      const emitPromise = firstValueFrom(facade.validateFormulaFailure$);

      store.dispatch(FileProcessingActions.validateFormulaFailure({ error: 'Validation failed' }));
      const result = await emitPromise;

      expect(result.type).toBe(FileProcessingActions.validateFormulaFailure.type);
      expect(result.error).toBe('Validation failed');
    });

    it('should not emit when an unrelated action is dispatched', () => {
      const emitted: unknown[] = [];
      facade.validateFormulaFailure$.subscribe((v) => emitted.push(v));
      store.dispatch(FileProcessingActions.getFiles());

      expect(emitted.length).toBe(0);
    });
  });

  describe('validateFormula()', () => {
    it('should dispatch validateFormula action with the provided formula and sourceFields', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const formula = 'A * B + C';
      const sourceFields = ['A', 'B', 'C'];

      facade.validateFormula(formula, sourceFields);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.validateFormula({ formula, sourceFields }));
    });

    it('should dispatch validateFormula action with empty sourceFields', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const formula = '100';
      const sourceFields: string[] = [];

      facade.validateFormula(formula, sourceFields);

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.validateFormula({ formula, sourceFields }));
    });
  });

  describe('resetFormulaValidation()', () => {
    it('should dispatch resetFormulaValidation action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.resetFormulaValidation();

      expect(dispatchSpy).toHaveBeenCalledWith(FileProcessingActions.resetFormulaValidation());
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Action } from '@ngrx/store';
import { Router } from '@angular/router';
import { firstValueFrom, of, Subject, take, throwError, toArray } from 'rxjs';

import { FileProcessingEffects } from './file-processing.effects';
import { FilesService } from '../services/files/files.service';
import { ManufacturersService } from '../services/manufacturers/manufacturers.service';
import { TargetFieldsService } from '../services/target-fields/target-fields.service';
import { MapingsService } from '../services/mappings/mapings.service';
import { CalculationsService } from '../services/calculations/calculations.service';
import { TransformationService } from '../services/transformation/transformation.service';
import { ComparisonResultsService } from '../services/comparison-results/comparison-results.service';
import { UsersService } from '../services/users/users.service';
import * as FileProcessingActions from './file-processing.actions';
import {
  FileJob,
  FileMapping,
  FileMetadata,
  User,
  Manufacturer,
  MappingOrigin,
  TargetField,
  FileCalculation,
  FileCalculationResponse,
  GetComparisonResultsResponse,
  CalculationChangesResponse,
  ComparisonProductStatus,
} from '@hcworkspace/building-materials/file-processing/model';

describe('FileProcessingEffects', () => {
  let actions$: Subject<Action>;
  let effects: FileProcessingEffects;
  let filesService: jest.Mocked<FilesService>;
  let manufacturersService: jest.Mocked<ManufacturersService>;
  let targetFieldsService: jest.Mocked<TargetFieldsService>;
  let mapingsService: jest.Mocked<MapingsService>;
  let calculationsService: jest.Mocked<CalculationsService>;
  let transformationService: jest.Mocked<TransformationService>;
  let comparisonResultsService: jest.Mocked<ComparisonResultsService>;
  let usersService: jest.Mocked<UsersService>;
  let router: jest.Mocked<Router>;

  beforeEach(() => {
    actions$ = new Subject<Action>();

    const filesServiceStub = {
      fileUpload: jest.fn(),
      fileDelete: jest.fn(),
      saveFileMetadata: jest.fn(),
      getFiles: jest.fn(),
      getFile: jest.fn(),
      downloadRawFile: jest.fn(),
    };

    const mapingsServiceStub = {
      getFileMapping: jest.fn(),
      saveMapping: jest.fn(),
      confirmSaveMapping: jest.fn(),
    };

    const manufacturersServiceStub = {
      getManufacturers: jest.fn(),
    };

    const targetFieldsServiceStub = {
      getTargetFields: jest.fn(),
    };

    const calculationsServiceStub = {
      getCalculations: jest.fn(),
      confirmCalculations: jest.fn(),
      saveCalculations: jest.fn(),
      getCalculationChanges: jest.fn(),
      deleteBusinessRule: jest.fn(),
      validateFormula: jest.fn(),
    };

    const transformationServiceStub = {
      confirmTransformation: jest.fn(),
      downloadTransformationErrorReport: jest.fn(),
    };

    const comparisonResultsServiceStub = {
      getComparisonResults: jest.fn(),
      confirmComparison: jest.fn(),
    };

    const usersServiceStub = {
      getUsers: jest.fn(),
    };

    const routerStub = {
      navigate: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        FileProcessingEffects,
        { provide: FilesService, useValue: filesServiceStub },
        { provide: ManufacturersService, useValue: manufacturersServiceStub },
        { provide: TargetFieldsService, useValue: targetFieldsServiceStub },
        { provide: MapingsService, useValue: mapingsServiceStub },
        { provide: CalculationsService, useValue: calculationsServiceStub },
        { provide: TransformationService, useValue: transformationServiceStub },
        { provide: ComparisonResultsService, useValue: comparisonResultsServiceStub },
        { provide: UsersService, useValue: usersServiceStub },
        { provide: Router, useValue: routerStub },
        provideMockActions(() => actions$),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(FileProcessingEffects);
    filesService = TestBed.inject(FilesService) as jest.Mocked<FilesService>;
    manufacturersService = TestBed.inject(ManufacturersService) as jest.Mocked<ManufacturersService>;
    targetFieldsService = TestBed.inject(TargetFieldsService) as jest.Mocked<TargetFieldsService>;
    mapingsService = TestBed.inject(MapingsService) as jest.Mocked<MapingsService>;
    calculationsService = TestBed.inject(CalculationsService) as jest.Mocked<CalculationsService>;
    transformationService = TestBed.inject(TransformationService) as jest.Mocked<TransformationService>;
    comparisonResultsService = TestBed.inject(ComparisonResultsService) as jest.Mocked<ComparisonResultsService>;
    usersService = TestBed.inject(UsersService) as jest.Mocked<UsersService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
  });

  afterEach(() => {
    actions$.complete();
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('uploadFile$', () => {
    const file = new File(['content'], 'test.csv', { type: 'text/csv' });
    const metadata: FileMetadata = {
      manufacturerId: '1',
      priceEffectiveAt: '2026-01-01',
      countries: ['US'],
      currency: 'USD',
    };

    it('should dispatch uploadFileSuccess and getFiles when upload succeeds', async () => {
      const response = { fileId: 'abc-123' } as FileJob;
      filesService.fileUpload.mockReturnValue(of(response));

      const resultsPromise = firstValueFrom(effects.uploadFile$.pipe(take(2), toArray()));
      actions$.next(FileProcessingActions.uploadFile({ file, metadata }));
      const results = await resultsPromise;

      expect(results).toEqual([
        FileProcessingActions.uploadFileSuccess({ response }),
        FileProcessingActions.getFiles(),
      ]);
      expect(filesService.fileUpload).toHaveBeenCalledWith(expect.any(FormData));
    });

    it('should dispatch uploadFileFailure with fallback message when a generic Error is thrown', async () => {
      filesService.fileUpload.mockReturnValue(throwError(() => new Error('Network error')));

      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.uploadFileFailure({ error: 'Upload failed' }));
    });

    it('should dispatch uploadFileFailure with conflict message when status is 409', async () => {
      filesService.fileUpload.mockReturnValue(throwError(() => ({ status: 409 })));

      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.uploadFileFailure({ error: 'Failed to upload the file. \nFile already exist.' })
      );
    });

    it('should dispatch uploadFileFailure with fallback message when the error has no status', async () => {
      filesService.fileUpload.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.uploadFileFailure({ error: 'Upload failed' }));
    });

    it('should dispatch uploadFileFailure with fallback message when null is thrown', async () => {
      filesService.fileUpload.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.uploadFileFailure({ error: 'Upload failed' }));
    });

    it('should not append PriceEffectiveAt or Currency when they are not provided', async () => {
      const response = { fileId: 'abc-123' } as FileJob;
      filesService.fileUpload.mockReturnValue(of(response));

      const metadataWithoutOptionals = { manufacturerId: '1', countries: ['US'] } as any;
      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file, metadata: metadataWithoutOptionals }));
      await resultPromise;

      const formData: FormData = filesService.fileUpload.mock.calls[0][0];
      expect(formData.has('PriceEffectiveAt')).toBe(false);
      expect(formData.has('Currency')).toBe(false);
    });

    it('should not dispatch when cancelUpload is dispatched before the service resolves', () => {
      const uploadSubject = new Subject<FileJob>();
      filesService.fileUpload.mockReturnValue(uploadSubject);

      let dispatched = false;
      const subscription = effects.uploadFile$.subscribe(() => {
        dispatched = true;
      });

      actions$.next(FileProcessingActions.uploadFile({ file, metadata }));
      actions$.next(FileProcessingActions.cancelUpload());
      uploadSubject.next({ fileId: 'abc-123' } as FileJob);

      expect(dispatched).toBe(false);
      subscription.unsubscribe();
    });
  });

  describe('deleteFile$', () => {
    const id = 'abc-123';

    it('should dispatch deleteFileSuccess on a successful delete', async () => {
      filesService.fileDelete.mockReturnValue(of(void 0));

      const resultPromise = firstValueFrom(effects.deleteFile$);
      actions$.next(FileProcessingActions.deleteFile({ id }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteFileSuccess());
      expect(filesService.fileDelete).toHaveBeenCalledWith(id);
    });

    it('should dispatch deleteFileFailure with the error message when an Error is thrown', async () => {
      filesService.fileDelete.mockReturnValue(throwError(() => new Error('Delete error')));

      const resultPromise = firstValueFrom(effects.deleteFile$);
      actions$.next(FileProcessingActions.deleteFile({ id }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteFileFailure({ error: 'Delete error' }));
    });

    it('should dispatch deleteFileFailure with the fallback message when the error has no message', async () => {
      filesService.fileDelete.mockReturnValue(throwError(() => ({ code: 404 })));

      const resultPromise = firstValueFrom(effects.deleteFile$);
      actions$.next(FileProcessingActions.deleteFile({ id }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteFileFailure({ error: 'Delete failed' }));
    });

    it('should dispatch deleteFileFailure with the fallback message when null is thrown', async () => {
      filesService.fileDelete.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.deleteFile$);
      actions$.next(FileProcessingActions.deleteFile({ id }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteFileFailure({ error: 'Delete failed' }));
    });
  });

  describe('loadManufacturers$', () => {
    it('should dispatch loadManufacturersSuccess with the returned manufacturers', async () => {
      const manufacturers = [{ id: '1', name: 'Acme' }];
      const response: Manufacturer[] = manufacturers;
      manufacturersService.getManufacturers.mockReturnValue(of(response));

      const resultPromise = firstValueFrom(effects.loadManufacturers$);
      actions$.next(FileProcessingActions.loadManufacturers());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadManufacturersSuccess({ manufacturers }));
    });

    it('should dispatch loadManufacturersFailure with the error message', async () => {
      manufacturersService.getManufacturers.mockReturnValue(throwError(() => new Error('Load failed')));

      const resultPromise = firstValueFrom(effects.loadManufacturers$);
      actions$.next(FileProcessingActions.loadManufacturers());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadManufacturersFailure({ error: 'Load failed' }));
    });

    it('should dispatch loadManufacturersFailure with fallback message when error has no message', async () => {
      manufacturersService.getManufacturers.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.loadManufacturers$);
      actions$.next(FileProcessingActions.loadManufacturers());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadManufacturersFailure({ error: 'Failed to load manufacturers' }));
    });
  });

  describe('saveFileMetadata$', () => {
    const fileId = 'file-123';
    const metadata = { manufacturerId: '1', priceEffectiveAt: '2026-01-01', countries: ['US'], currency: 'USD' };

    it('should dispatch saveFileMetadataSuccess with the service response', async () => {
      const response = { fileId: '1', fileName: 'report.xlsx' } as FileJob;
      filesService.saveFileMetadata.mockReturnValue(of(response));

      const resultPromise = firstValueFrom(effects.saveFileMetadata$);
      actions$.next(FileProcessingActions.saveFileMetadata({ fileId, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMetadataSuccess({ response }));
      expect(filesService.saveFileMetadata).toHaveBeenCalledWith(fileId, metadata);
    });

    it('should dispatch saveFileMetadataFailure with the error message', async () => {
      filesService.saveFileMetadata.mockReturnValue(throwError(() => new Error('Save failed')));

      const resultPromise = firstValueFrom(effects.saveFileMetadata$);
      actions$.next(FileProcessingActions.saveFileMetadata({ fileId, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMetadataFailure({ error: 'Save failed' }));
    });

    it('should dispatch saveFileMetadataFailure with fallback message when error has no message', async () => {
      filesService.saveFileMetadata.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.saveFileMetadata$);
      actions$.next(FileProcessingActions.saveFileMetadata({ fileId, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMetadataFailure({ error: 'Save file metadata failed' }));
    });

    it('should process saves for multiple rows without cancelling earlier requests', async () => {
      const response1 = { fileId: 'file-1' } as FileJob;
      const response2 = { fileId: 'file-2' } as FileJob;
      filesService.saveFileMetadata.mockReturnValueOnce(of(response1)).mockReturnValueOnce(of(response2));

      const resultsPromise = firstValueFrom(effects.saveFileMetadata$.pipe(take(2), toArray()));
      actions$.next(FileProcessingActions.saveFileMetadata({ fileId: 'file-1', metadata }));
      actions$.next(FileProcessingActions.saveFileMetadata({ fileId: 'file-2', metadata }));
      const results = await resultsPromise;

      expect(results).toEqual([
        FileProcessingActions.saveFileMetadataSuccess({ response: response1 }),
        FileProcessingActions.saveFileMetadataSuccess({ response: response2 }),
      ]);
    });
  });

  describe('getFiles$', () => {
    it('should dispatch getFilesSuccess with the returned files', async () => {
      const files: FileJob[] = [{ fileId: '1' } as FileJob];
      filesService.getFiles.mockReturnValue(of(files));

      const resultPromise = firstValueFrom(effects.getFiles$);
      actions$.next(FileProcessingActions.getFiles());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFilesSuccess({ files }));
      expect(filesService.getFiles).toHaveBeenCalled();
    });

    it('should dispatch getFilesFailure with the error message when an Error is thrown', async () => {
      filesService.getFiles.mockReturnValue(throwError(() => new Error('Network error')));

      const resultPromise = firstValueFrom(effects.getFiles$);
      actions$.next(FileProcessingActions.getFiles());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFilesFailure({ error: 'Network error' }));
    });

    it('should dispatch getFilesFailure with the fallback message when the error has no message', async () => {
      filesService.getFiles.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.getFiles$);
      actions$.next(FileProcessingActions.getFiles());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFilesFailure({ error: 'Failed to get files' }));
    });

    it('should dispatch getFilesFailure with the fallback message when null is thrown', async () => {
      filesService.getFiles.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.getFiles$);
      actions$.next(FileProcessingActions.getFiles());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFilesFailure({ error: 'Failed to get files' }));
    });
  });

  describe('getFile$', () => {
    it('should dispatch getFileSuccess with the returned file', async () => {
      const file: FileJob = { fileId: '1' } as FileJob;
      filesService.getFile.mockReturnValue(of(file));

      const resultPromise = firstValueFrom(effects.getFile$);
      actions$.next(FileProcessingActions.getFile({ fileId: '1' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFileSuccess({ file }));
      expect(filesService.getFile).toHaveBeenCalled();
    });

    it('should dispatch getFileFailure with the error message when an Error is thrown', async () => {
      filesService.getFile.mockReturnValue(throwError(() => new Error('Network error')));
      const resultPromise = firstValueFrom(effects.getFile$);
      actions$.next(FileProcessingActions.getFile({ fileId: '1' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFileFailure({ error: 'Network error' }));
    });

    it('should dispatch getFileFailure with the fallback message when the error has no message', async () => {
      filesService.getFile.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.getFile$);
      actions$.next(FileProcessingActions.getFile({ fileId: '1' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFileFailure({ error: 'Failed to get file' }));
    });

    it('should dispatch getFileFailure with the fallback message when null is thrown', async () => {
      filesService.getFile.mockReturnValue(throwError(() => null));
      const resultPromise = firstValueFrom(effects.getFile$);
      actions$.next(FileProcessingActions.getFile({ fileId: '1' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFileFailure({ error: 'Failed to get file' }));
    });
  });

  describe('getTargetFields$', () => {
    it('should dispatch getTargetFieldsSuccess with the returned target fields', async () => {
      const targetFields: TargetField[] = [
        { name: 'ProductName', dataType: 'string', required: true },
        { name: 'Price', dataType: 'number', required: false },
      ];
      targetFieldsService.getTargetFields.mockReturnValue(of(targetFields));

      const resultPromise = firstValueFrom(effects.getTargetFields$);
      actions$.next(FileProcessingActions.getTargetFields({ fileId: 'file-abc' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getTargetFieldsSuccess({ targetFields }));
      expect(targetFieldsService.getTargetFields).toHaveBeenCalledWith('file-abc');
    });

    it('should dispatch getTargetFieldsFailure with the error message when an Error is thrown', async () => {
      targetFieldsService.getTargetFields.mockReturnValue(throwError(() => new Error('Network error')));

      const resultPromise = firstValueFrom(effects.getTargetFields$);
      actions$.next(FileProcessingActions.getTargetFields({ fileId: 'file-abc' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getTargetFieldsFailure({ error: 'Network error' }));
    });

    it('should dispatch getTargetFieldsFailure with the fallback message when the error has no message', async () => {
      targetFieldsService.getTargetFields.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.getTargetFields$);
      actions$.next(FileProcessingActions.getTargetFields({ fileId: 'file-abc' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getTargetFieldsFailure({ error: 'Failed to get target fields' }));
    });

    it('should dispatch getTargetFieldsFailure with the fallback message when null is thrown', async () => {
      targetFieldsService.getTargetFields.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.getTargetFields$);
      actions$.next(FileProcessingActions.getTargetFields({ fileId: 'file-abc' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getTargetFieldsFailure({ error: 'Failed to get target fields' }));
    });
  });

  describe('getMappingFiles$', () => {
    const fileId = 'file-abc';
    const fileMapping: FileMapping = {
      fileId: 'f1',
      mappings: [
        {
          sourceField: 'Field1',
          sampleValues: ['v1'],
          targetFields: [],
          ignored: false,
          origin: MappingOrigin.Manual,
          suggestedTargetFields: [],
        },
      ],
    };

    it('should dispatch getFileMappingSuccess with the returned file mapping', async () => {
      mapingsService.getFileMapping.mockReturnValue(of(fileMapping));

      const resultPromise = firstValueFrom(effects.getMappingFiles$);
      actions$.next(FileProcessingActions.getFileMapping({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFileMappingSuccess({ fileMapping }));
      expect(mapingsService.getFileMapping).toHaveBeenCalledWith(fileId);
    });

    it('should dispatch getFileMappingFailure with the error message when an Error is thrown', async () => {
      mapingsService.getFileMapping.mockReturnValue(throwError(() => new Error('Mapping error')));

      const resultPromise = firstValueFrom(effects.getMappingFiles$);
      actions$.next(FileProcessingActions.getFileMapping({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFileMappingFailure({ error: 'Mapping error' }));
    });

    it('should dispatch getFileMappingFailure with the fallback message when null is thrown', async () => {
      mapingsService.getFileMapping.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.getMappingFiles$);
      actions$.next(FileProcessingActions.getFileMapping({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFileMappingFailure({ error: 'Failed to get file mapping' }));
    });
  });

  describe('saveFileMapping$', () => {
    const fileMapping: FileMapping = {
      fileId: 'f1',
      mappings: [],
    } as any;

    it('should dispatch saveFileMappingSuccess when saveMapping succeeds', async () => {
      const savedMapping: FileMapping = { fileId: 'f1', mappings: [] } as any;
      mapingsService.saveMapping.mockReturnValue(of(savedMapping));

      const resultPromise = firstValueFrom(effects.saveFileMapping$);
      actions$.next(FileProcessingActions.saveFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMappingSuccess({ fileMapping: savedMapping }));
      expect(mapingsService.saveMapping).toHaveBeenCalledWith(fileMapping);
    });

    it('should dispatch saveFileMappingFailure with error.error.title when save fails', async () => {
      mapingsService.saveMapping.mockReturnValue(throwError(() => ({ error: { title: 'Validation error' } })));

      const resultPromise = firstValueFrom(effects.saveFileMapping$);
      actions$.next(FileProcessingActions.saveFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMappingFailure({ error: 'Validation error' }));
    });

    it('should dispatch saveFileMappingFailure with fallback message when error has no title', async () => {
      mapingsService.saveMapping.mockReturnValue(throwError(() => new Error('Server error')));

      const resultPromise = firstValueFrom(effects.saveFileMapping$);
      actions$.next(FileProcessingActions.saveFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMappingFailure({ error: 'Save mapping failed' }));
    });

    it('should dispatch saveFileMappingFailure with fallback message when null is thrown', async () => {
      mapingsService.saveMapping.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.saveFileMapping$);
      actions$.next(FileProcessingActions.saveFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMappingFailure({ error: 'Save mapping failed' }));
    });
  });

  describe('saveAndConfirmFileMapping$', () => {
    const fileMapping: FileMapping = {
      fileId: 'f1',
      mappings: [],
    } as any;

    it('should dispatch confirmSaveFileMappingSuccess when both save and confirm succeed', async () => {
      const savedMapping = { ...fileMapping, fileId: 'file-abc' } as any;
      mapingsService.saveMapping.mockReturnValue(of(savedMapping));
      mapingsService.confirmSaveMapping.mockReturnValue(of(undefined));

      const resultPromise = firstValueFrom(effects.saveAndConfirmFileMapping$);
      actions$.next(FileProcessingActions.saveAndConfirmFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmSaveFileMappingSuccess());
      expect(mapingsService.saveMapping).toHaveBeenCalledWith(fileMapping);
      expect(mapingsService.confirmSaveMapping).toHaveBeenCalledWith('file-abc');
    });

    it('should dispatch confirmSaveFileMappingFailure with error.error.title when confirm fails', async () => {
      const savedMapping = { ...fileMapping, fileId: 'file-abc' } as any;
      mapingsService.saveMapping.mockReturnValue(of(savedMapping));
      mapingsService.confirmSaveMapping.mockReturnValue(throwError(() => ({ error: { title: 'Confirm error' } })));

      const resultPromise = firstValueFrom(effects.saveAndConfirmFileMapping$);
      actions$.next(FileProcessingActions.saveAndConfirmFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmSaveFileMappingFailure({ error: 'Confirm error' }));
    });

    it('should dispatch confirmSaveFileMappingFailure with fallback message when confirm error has no title', async () => {
      const savedMapping = { ...fileMapping, fileId: 'file-abc' } as any;
      mapingsService.saveMapping.mockReturnValue(of(savedMapping));
      mapingsService.confirmSaveMapping.mockReturnValue(throwError(() => new Error('Confirm failed')));

      const resultPromise = firstValueFrom(effects.saveAndConfirmFileMapping$);
      actions$.next(FileProcessingActions.saveAndConfirmFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmSaveFileMappingFailure({ error: 'Confirm save failed' }));
    });

    it('should dispatch confirmSaveFileMappingFailure with fallback message when null is thrown from confirm', async () => {
      const savedMapping = { ...fileMapping, fileId: 'file-abc' } as any;
      mapingsService.saveMapping.mockReturnValue(of(savedMapping));
      mapingsService.confirmSaveMapping.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.saveAndConfirmFileMapping$);
      actions$.next(FileProcessingActions.saveAndConfirmFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmSaveFileMappingFailure({ error: 'Confirm save failed' }));
    });

    it('should dispatch saveFileMappingFailure with error.error.title when save fails', async () => {
      mapingsService.saveMapping.mockReturnValue(throwError(() => ({ error: { title: 'Save error' } })));

      const resultPromise = firstValueFrom(effects.saveAndConfirmFileMapping$);
      actions$.next(FileProcessingActions.saveAndConfirmFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMappingFailure({ error: 'Save error' }));
    });

    it('should dispatch saveFileMappingFailure with fallback message when save error has no title', async () => {
      mapingsService.saveMapping.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.saveAndConfirmFileMapping$);
      actions$.next(FileProcessingActions.saveAndConfirmFileMapping({ fileMapping }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMappingFailure({ error: 'Save mapping failed' }));
    });
  });

  describe('getCalculations$', () => {
    it('should dispatch getCalculationsSuccess when getCalculations succeeds', async () => {
      const fileId = 'test-file-123';
      const calculations: FileCalculation[] = [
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
      const response: FileCalculationResponse = { fileId, calculations, primaryKeyTargetFields: ['UPC'] };
      calculationsService.getCalculations.mockReturnValue(of(response));

      const resultPromise = firstValueFrom(effects.getCalculations$);
      actions$.next(FileProcessingActions.getCalculations({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.getCalculationsSuccess({ calculations, primaryKeyTargetFields: ['UPC'] })
      );
      expect(calculationsService.getCalculations).toHaveBeenCalledWith(fileId);
    });

    it('should dispatch getCalculationsFailure when getCalculations fails', async () => {
      const fileId = 'test-file-123';
      calculationsService.getCalculations.mockReturnValue(throwError(() => new Error('Server error')));

      const resultPromise = firstValueFrom(effects.getCalculations$);
      actions$.next(FileProcessingActions.getCalculations({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getCalculationsFailure({ error: 'Server error' }));
    });

    it('should dispatch getCalculationsFailure with fallback message when error has no message', async () => {
      const fileId = 'test-file-123';
      calculationsService.getCalculations.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.getCalculations$);
      actions$.next(FileProcessingActions.getCalculations({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getCalculationsFailure({ error: 'Failed to get calculations' }));
    });

    it('should dispatch getCalculationsFailure with fallback message when null is thrown', async () => {
      const fileId = 'test-file-123';
      calculationsService.getCalculations.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.getCalculations$);
      actions$.next(FileProcessingActions.getCalculations({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getCalculationsFailure({ error: 'Failed to get calculations' }));
    });
  });

  describe('getCalculationChanges$', () => {
    const fileId = 'test-file-123';

    it('should dispatch getCalculationChangesSuccess when getCalculationChanges succeeds', async () => {
      const changes: CalculationChangesResponse = {
        hasChanges: true,
        fileId,
        primaryKeyChanges: [{ previousPrimaryKeys: ['OldPK'], newPrimaryKey: ['NewPK'] }],
        mappingChanges: [
          { sourceField: 'Source', previousTargetFields: ['OldTarget'], newTargetFields: ['NewTarget'] },
        ],
        calculationChanges: [{ targetField: 'Field', previousFormula: 'OldFormula', newFormula: 'NewFormula' }],
      };
      calculationsService.getCalculationChanges.mockReturnValue(of(changes));

      const resultPromise = firstValueFrom(effects.getCalculationChanges$);
      actions$.next(FileProcessingActions.getCalculationChanges({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getCalculationChangesSuccess({ changes }));
      expect(calculationsService.getCalculationChanges).toHaveBeenCalledWith(fileId);
    });

    it('should dispatch getCalculationChangesSuccess with hasChanges false when no changes', async () => {
      const changes: CalculationChangesResponse = {
        hasChanges: false,
        fileId,
        primaryKeyChanges: [],
        mappingChanges: [],
        calculationChanges: [],
      };
      calculationsService.getCalculationChanges.mockReturnValue(of(changes));

      const resultPromise = firstValueFrom(effects.getCalculationChanges$);
      actions$.next(FileProcessingActions.getCalculationChanges({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getCalculationChangesSuccess({ changes }));
    });

    it('should dispatch getCalculationChangesFailure when getCalculationChanges fails', async () => {
      calculationsService.getCalculationChanges.mockReturnValue(throwError(() => new Error('Server error')));

      const resultPromise = firstValueFrom(effects.getCalculationChanges$);
      actions$.next(FileProcessingActions.getCalculationChanges({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getCalculationChangesFailure({ error: 'Server error' }));
    });

    it('should dispatch getCalculationChangesFailure with fallback message when error has no message', async () => {
      calculationsService.getCalculationChanges.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.getCalculationChanges$);
      actions$.next(FileProcessingActions.getCalculationChanges({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.getCalculationChangesFailure({ error: 'Failed to get calculation changes' })
      );
    });

    it('should dispatch getCalculationChangesFailure with fallback message when null is thrown', async () => {
      calculationsService.getCalculationChanges.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.getCalculationChanges$);
      actions$.next(FileProcessingActions.getCalculationChanges({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.getCalculationChangesFailure({ error: 'Failed to get calculation changes' })
      );
    });
  });

  describe('getComparisonResults$', () => {
    const params = { fileId: 'file-123', pageNumber: 1, pageSize: 20 };

    it('should dispatch getComparisonResultsSuccess with the returned results', async () => {
      const results = { fileId: 'file-123' } as GetComparisonResultsResponse;
      comparisonResultsService.getComparisonResults.mockReturnValue(of(results));

      const resultPromise = firstValueFrom(effects.getComparisonResults$);
      actions$.next(FileProcessingActions.getComparisonResults(params));
      const result = await resultPromise;

      expect(result).toMatchObject({ type: FileProcessingActions.getComparisonResultsSuccess.type });
      expect((result as ReturnType<typeof FileProcessingActions.getComparisonResultsSuccess>).results.fileId).toBe(
        'file-123'
      );
      expect(comparisonResultsService.getComparisonResults).toHaveBeenCalledWith(params);
    });

    it('should copy first product attributes (with changed: false) onto mock critical rows', async () => {
      const results: GetComparisonResultsResponse = {
        fileId: 'file-123',
        summary: { totalProducts: 1, newProducts: 1, updatedProducts: 0, unchangedProducts: 0, criticalProducts: 0 },
        columns: ['fieldA'],
        primaryKeyColumns: ['GTIN'],
        products: {
          items: [
            {
              status: ComparisonProductStatus.New,
              changesCount: 0,
              anomalies: [],
              sourceConflictGroupId: '',
              targetConflictGroupId: '',
              attributes: [{ name: 'fieldA', afterValue: 'v1', beforeValue: '', changed: true }],
            },
          ],
          totalItems: 1,
          pageNumber: 1,
          pageSize: 20,
          itemCount: 1,
          totalPages: 1,
        },
      };
      comparisonResultsService.getComparisonResults.mockReturnValue(of(results));

      const resultPromise = firstValueFrom(effects.getComparisonResults$);
      actions$.next(FileProcessingActions.getComparisonResults(params));
      const dispatched = (await resultPromise) as ReturnType<typeof FileProcessingActions.getComparisonResultsSuccess>;

      // mock critical items start at index 1; their attributes must have changed reset to false
      const mockCriticalItem = dispatched.results.products.items[1];
      expect(mockCriticalItem.attributes[0]).toEqual({
        name: 'fieldA',
        afterValue: 'v1',
        beforeValue: '',
        changed: false,
      });
    });

    it('should dispatch getComparisonResultsFailure with the error message', async () => {
      comparisonResultsService.getComparisonResults.mockReturnValue(throwError(() => new Error('Server error')));

      const resultPromise = firstValueFrom(effects.getComparisonResults$);
      actions$.next(FileProcessingActions.getComparisonResults(params));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getComparisonResultsFailure({ error: 'Server error' }));
    });

    it('should dispatch getComparisonResultsFailure with fallback message when error has no message', async () => {
      comparisonResultsService.getComparisonResults.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.getComparisonResults$);
      actions$.next(FileProcessingActions.getComparisonResults(params));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.getComparisonResultsFailure({ error: 'Failed to get comparison results' })
      );
    });
  });

  describe('confirmTransformation$', () => {
    it('should dispatch confirmTransformationSuccess when confirm succeeds', async () => {
      const fileId = 'test-file-456';
      transformationService.confirmTransformation.mockReturnValue(of(undefined));

      const resultPromise = firstValueFrom(effects.confirmTransformation$);
      actions$.next(FileProcessingActions.confirmTransformation({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmTransformationSuccess());
      expect(transformationService.confirmTransformation).toHaveBeenCalledWith(fileId);
    });

    it('should dispatch confirmTransformationFailure when confirm fails', async () => {
      const fileId = 'test-file-456';
      transformationService.confirmTransformation.mockReturnValue(
        throwError(() => new Error('Transformation confirmation failed'))
      );

      const resultPromise = firstValueFrom(effects.confirmTransformation$);
      actions$.next(FileProcessingActions.confirmTransformation({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.confirmTransformationFailure({ error: 'Transformation confirmation failed' })
      );
    });

    it('should dispatch confirmTransformationFailure with fallback message when error has no message', async () => {
      const fileId = 'test-file-456';
      transformationService.confirmTransformation.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.confirmTransformation$);
      actions$.next(FileProcessingActions.confirmTransformation({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.confirmTransformationFailure({ error: 'Failed to confirm transformation' })
      );
    });
  });

  describe('confirmComparison$', () => {
    it('should dispatch confirmComparisonSuccess when confirm succeeds', async () => {
      const fileId = 'test-file-comparison-123';
      comparisonResultsService.confirmComparison.mockReturnValue(of(undefined));

      const resultPromise = firstValueFrom(effects.confirmComparison$);
      actions$.next(FileProcessingActions.confirmComparison({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmComparisonSuccess());
      expect(comparisonResultsService.confirmComparison).toHaveBeenCalledWith(fileId);
    });

    it('should dispatch confirmComparisonSuccess when a 504 error is received', async () => {
      const fileId = 'test-file-comparison-504';
      comparisonResultsService.confirmComparison.mockReturnValue(
        throwError(() => ({ status: 504, message: 'Gateway Timeout' }))
      );

      const resultPromise = firstValueFrom(effects.confirmComparison$);
      actions$.next(FileProcessingActions.confirmComparison({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmComparisonSuccess());
    });

    it('should dispatch confirmComparisonFailure when a non-504 error is received', async () => {
      const fileId = 'test-file-comparison-500';
      comparisonResultsService.confirmComparison.mockReturnValue(
        throwError(() => new Error('Comparison confirmation failed'))
      );

      const resultPromise = firstValueFrom(effects.confirmComparison$);
      actions$.next(FileProcessingActions.confirmComparison({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.confirmComparisonFailure({ error: 'Comparison confirmation failed' })
      );
    });

    it('should dispatch confirmComparisonFailure with fallback message when error has no message', async () => {
      const fileId = 'test-file-comparison-unknown';
      comparisonResultsService.confirmComparison.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.confirmComparison$);
      actions$.next(FileProcessingActions.confirmComparison({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmComparisonFailure({ error: 'Failed to confirm comparison' }));
    });
  });

  describe('downloadTransformationErrorReport$', () => {
    let createElementSpy: jest.SpyInstance;
    let createObjectURLSpy: jest.SpyInstance;
    let revokeObjectURLSpy: jest.SpyInstance;

    beforeEach(() => {
      createElementSpy = jest.spyOn(document, 'createElement');

      // Mock window.URL methods
      if (!window.URL.createObjectURL) {
        window.URL.createObjectURL = jest.fn();
      }
      if (!window.URL.revokeObjectURL) {
        window.URL.revokeObjectURL = jest.fn();
      }

      createObjectURLSpy = jest.spyOn(window.URL, 'createObjectURL').mockReturnValue('blob:mock-url');
      revokeObjectURLSpy = jest.spyOn(window.URL, 'revokeObjectURL').mockImplementation(() => {});
    });

    afterEach(() => {
      createElementSpy.mockRestore();
      createObjectURLSpy.mockRestore();
      revokeObjectURLSpy.mockRestore();
    });

    it('should download the file and dispatch downloadTransformationErrorReportSuccess', async () => {
      const fileId = 'test-file-789';
      const mockBlob = new Blob(['test data'], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const mockResponse = {
        body: mockBlob,
        headers: {
          get: jest.fn().mockReturnValue("filename*=UTF-8''errors.xlsx"),
        },
      };

      transformationService.downloadTransformationErrorReport.mockReturnValue(of(mockResponse as any));

      const mockLink = {
        href: '',
        download: '',
        click: jest.fn(),
      };
      createElementSpy.mockReturnValue(mockLink as any);

      const resultPromise = firstValueFrom(effects.downloadTransformationErrorReport$);
      actions$.next(FileProcessingActions.downloadTransformationErrorReport({ fileId }));
      const result = await resultPromise;

      expect(transformationService.downloadTransformationErrorReport).toHaveBeenCalledWith(fileId);
      expect(createObjectURLSpy).toHaveBeenCalledWith(mockBlob);
      expect(mockLink.download).toBe('errors.xlsx');
      expect(mockLink.click).toHaveBeenCalled();
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock-url');
      expect(result).toEqual(FileProcessingActions.downloadTransformationErrorReportSuccess());
    });

    it('should use default filename when content-disposition header is not present', async () => {
      const fileId = 'test-file-789';
      const mockBlob = new Blob(['test data']);
      const mockResponse = {
        body: mockBlob,
        headers: {
          get: jest.fn().mockReturnValue(null),
        },
      };

      transformationService.downloadTransformationErrorReport.mockReturnValue(of(mockResponse as any));

      const mockLink = {
        href: '',
        download: '',
        click: jest.fn(),
      };
      createElementSpy.mockReturnValue(mockLink as any);

      const resultPromise = firstValueFrom(effects.downloadTransformationErrorReport$);
      actions$.next(FileProcessingActions.downloadTransformationErrorReport({ fileId }));
      await resultPromise;

      expect(mockLink.download).toBe(`transformation-errors-${fileId}.xlsx`);
    });

    it('should decode UTF-8 encoded filename from content-disposition', async () => {
      const fileId = 'test-file-789';
      const mockBlob = new Blob(['test data']);
      const mockResponse = {
        body: mockBlob,
        headers: {
          get: jest.fn().mockReturnValue("filename*=UTF-8''test%20file%20errors.xlsx"),
        },
      };

      transformationService.downloadTransformationErrorReport.mockReturnValue(of(mockResponse as any));

      const mockLink = {
        href: '',
        download: '',
        click: jest.fn(),
      };
      createElementSpy.mockReturnValue(mockLink as any);

      const resultPromise = firstValueFrom(effects.downloadTransformationErrorReport$);
      actions$.next(FileProcessingActions.downloadTransformationErrorReport({ fileId }));
      await resultPromise;

      expect(mockLink.download).toBe('test file errors.xlsx');
    });

    it('should use default filename when content-disposition has non-UTF-8 format', async () => {
      const fileId = 'test-file-789';
      const mockBlob = new Blob(['test data']);
      const mockResponse = {
        body: mockBlob,
        headers: {
          get: jest.fn().mockReturnValue('attachment; filename="errors.xlsx"'),
        },
      };

      transformationService.downloadTransformationErrorReport.mockReturnValue(of(mockResponse as any));

      const mockLink = {
        href: '',
        download: '',
        click: jest.fn(),
      };
      createElementSpy.mockReturnValue(mockLink as any);

      const resultPromise = firstValueFrom(effects.downloadTransformationErrorReport$);
      actions$.next(FileProcessingActions.downloadTransformationErrorReport({ fileId }));
      await resultPromise;

      expect(mockLink.download).toBe(`transformation-errors-${fileId}.xlsx`);
    });

    it('should dispatch downloadTransformationErrorReportFailure when download fails', async () => {
      const fileId = 'test-file-789';
      transformationService.downloadTransformationErrorReport.mockReturnValue(
        throwError(() => new Error('Download failed'))
      );

      const resultPromise = firstValueFrom(effects.downloadTransformationErrorReport$);
      actions$.next(FileProcessingActions.downloadTransformationErrorReport({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.downloadTransformationErrorReportFailure({ error: 'Download failed' })
      );
    });

    it('should dispatch downloadTransformationErrorReportFailure with fallback message when error has no message', async () => {
      const fileId = 'test-file-789';
      transformationService.downloadTransformationErrorReport.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.downloadTransformationErrorReport$);
      actions$.next(FileProcessingActions.downloadTransformationErrorReport({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.downloadTransformationErrorReportFailure({
          error: 'Failed to download transformation error report',
        })
      );
    });

    it('should not download when response body is null', async () => {
      const fileId = 'test-file-789';
      const mockResponse = {
        body: null,
        headers: {
          get: jest.fn(),
        },
      };

      transformationService.downloadTransformationErrorReport.mockReturnValue(of(mockResponse as any));

      const mockLink = {
        href: '',
        download: '',
        click: jest.fn(),
      };
      createElementSpy.mockReturnValue(mockLink as any);

      const resultPromise = firstValueFrom(effects.downloadTransformationErrorReport$);
      actions$.next(FileProcessingActions.downloadTransformationErrorReport({ fileId }));
      const result = await resultPromise;

      expect(createObjectURLSpy).not.toHaveBeenCalled();
      expect(mockLink.click).not.toHaveBeenCalled();
      expect(result).toEqual(FileProcessingActions.downloadTransformationErrorReportSuccess());
    });
  });

  describe('downloadRawFile$', () => {
    let createElementSpy: jest.SpyInstance;
    let createObjectURLSpy: jest.SpyInstance;
    let revokeObjectURLSpy: jest.SpyInstance;

    beforeEach(() => {
      createElementSpy = jest.spyOn(document, 'createElement');

      if (!window.URL.createObjectURL) {
        window.URL.createObjectURL = jest.fn();
      }
      if (!window.URL.revokeObjectURL) {
        window.URL.revokeObjectURL = jest.fn();
      }

      createObjectURLSpy = jest.spyOn(window.URL, 'createObjectURL').mockReturnValue('blob:mock-url');
      revokeObjectURLSpy = jest.spyOn(window.URL, 'revokeObjectURL').mockImplementation(() => {});
    });

    afterEach(() => {
      createElementSpy.mockRestore();
      createObjectURLSpy.mockRestore();
      revokeObjectURLSpy.mockRestore();
    });

    it('should download the file and dispatch downloadRawFileSuccess when blob is present', async () => {
      const fileId = 'raw-file-uuid';
      const mockBlob = new Blob(['raw content'], { type: 'application/octet-stream' });
      const mockResponse = {
        body: mockBlob,
        headers: { get: jest.fn().mockReturnValue("filename*=UTF-8''source.xlsx") },
      };
      filesService.downloadRawFile.mockReturnValue(of(mockResponse as any));
      const mockLink = { href: '', download: '', click: jest.fn() };
      createElementSpy.mockReturnValue(mockLink as any);
      const resultPromise = firstValueFrom(effects.downloadRawFile$);
      actions$.next(FileProcessingActions.downloadRawFile({ fileId }));
      const result = await resultPromise;
      expect(filesService.downloadRawFile).toHaveBeenCalledWith(fileId);
      expect(createObjectURLSpy).toHaveBeenCalledWith(mockBlob);
      expect(mockLink.download).toBe('source.xlsx');
      expect(mockLink.click).toHaveBeenCalled();
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock-url');
      expect(result).toEqual(FileProcessingActions.downloadRawFileSuccess());
    });

    it('should use fallback filename when content-disposition header is absent', async () => {
      const fileId = 'raw-file-uuid';
      const mockBlob = new Blob(['raw content']);
      const mockResponse = {
        body: mockBlob,
        headers: { get: jest.fn().mockReturnValue(null) },
      };
      filesService.downloadRawFile.mockReturnValue(of(mockResponse as any));
      const mockLink = { href: '', download: '', click: jest.fn() };
      createElementSpy.mockReturnValue(mockLink as any);
      const resultPromise = firstValueFrom(effects.downloadRawFile$);
      actions$.next(FileProcessingActions.downloadRawFile({ fileId }));
      await resultPromise;
      expect(mockLink.download).toBe(`raw-file-${fileId}`);
    });

    it('should not download when response body is null and still dispatch downloadRawFileSuccess', async () => {
      const fileId = 'raw-file-uuid';
      const mockResponse = { body: null, headers: { get: jest.fn() } };
      filesService.downloadRawFile.mockReturnValue(of(mockResponse as any));
      const mockLink = { href: '', download: '', click: jest.fn() };
      createElementSpy.mockReturnValue(mockLink as any);
      const resultPromise = firstValueFrom(effects.downloadRawFile$);
      actions$.next(FileProcessingActions.downloadRawFile({ fileId }));
      const result = await resultPromise;
      expect(createObjectURLSpy).not.toHaveBeenCalled();
      expect(mockLink.click).not.toHaveBeenCalled();
      expect(result).toEqual(FileProcessingActions.downloadRawFileSuccess());
    });

    it('should dispatch downloadRawFileFailure when service throws', async () => {
      const fileId = 'raw-file-uuid';
      filesService.downloadRawFile.mockReturnValue(throwError(() => new Error('Network error')));
      const resultPromise = firstValueFrom(effects.downloadRawFile$);
      actions$.next(FileProcessingActions.downloadRawFile({ fileId }));
      const result = await resultPromise;
      expect(result).toEqual(FileProcessingActions.downloadRawFileFailure({ error: 'Network error' }));
    });

    it('should dispatch downloadRawFileFailure with fallback message when error has no message', async () => {
      const fileId = 'raw-file-uuid';
      filesService.downloadRawFile.mockReturnValue(throwError(() => ({ code: 500 })));
      const resultPromise = firstValueFrom(effects.downloadRawFile$);
      actions$.next(FileProcessingActions.downloadRawFile({ fileId }));
      const result = await resultPromise;
      expect(result).toEqual(FileProcessingActions.downloadRawFileFailure({ error: 'Failed to download raw file' }));
    });

    it('should use fallback filename when content-disposition has malformed percent-encoding', async () => {
      const fileId = 'raw-file-uuid';
      const mockBlob = new Blob(['raw content']);
      const mockResponse = {
        body: mockBlob,
        headers: { get: jest.fn().mockReturnValue("filename*=UTF-8''bad%GGname.xlsx") },
      };
      filesService.downloadRawFile.mockReturnValue(of(mockResponse as any));
      const mockLink = { href: '', download: '', click: jest.fn() };
      createElementSpy.mockReturnValue(mockLink as any);
      const resultPromise = firstValueFrom(effects.downloadRawFile$);
      actions$.next(FileProcessingActions.downloadRawFile({ fileId }));
      await resultPromise;
      expect(mockLink.download).toBe(`raw-file-${fileId}`);
    });
  });

  describe('saveCalculations$', () => {
    const fileId = 'test-file-123';
    const calculations: FileCalculation[] = [
      { targetField: 'UPC', dataType: 'String', formula: 'CONCAT(A, B)', sourceFields: [] },
    ];
    const primaryKeyTargetFields = ['UPC'];

    it('should dispatch saveCalculationsSuccess when service succeeds', async () => {
      calculationsService.saveCalculations.mockReturnValue(of(undefined));

      const resultPromise = firstValueFrom(effects.saveCalculations$);
      actions$.next(FileProcessingActions.saveCalculations({ fileId, calculations, primaryKeyTargetFields }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveCalculationsSuccess({ calculations }));
      expect(calculationsService.saveCalculations).toHaveBeenCalledWith({
        fileId,
        calculations,
        primaryKeyTargetFields,
      });
    });

    it('should dispatch saveCalculationsFailure with error message when service throws', async () => {
      calculationsService.saveCalculations.mockReturnValue(throwError(() => new Error('Save failed')));

      const resultPromise = firstValueFrom(effects.saveCalculations$);
      actions$.next(FileProcessingActions.saveCalculations({ fileId, calculations, primaryKeyTargetFields }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveCalculationsFailure({ error: 'Save failed' }));
    });

    it('should dispatch saveCalculationsFailure with fallback message when error has no message', async () => {
      calculationsService.saveCalculations.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.saveCalculations$);
      actions$.next(FileProcessingActions.saveCalculations({ fileId, calculations, primaryKeyTargetFields }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveCalculationsFailure({ error: 'Failed to save calculations' }));
    });
  });

  describe('confirmCalculations$', () => {
    const fileId = 'test-file-456';

    it('should dispatch confirmCalculationsSuccess when service succeeds', async () => {
      calculationsService.confirmCalculations.mockReturnValue(of(undefined));

      const resultPromise = firstValueFrom(effects.confirmCalculations$);
      actions$.next(FileProcessingActions.confirmCalculations({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmCalculationsSuccess());
      expect(calculationsService.confirmCalculations).toHaveBeenCalledWith(fileId);
    });

    it('should dispatch confirmCalculationsFailure with error message when service throws', async () => {
      calculationsService.confirmCalculations.mockReturnValue(throwError(() => new Error('Confirm failed')));

      const resultPromise = firstValueFrom(effects.confirmCalculations$);
      actions$.next(FileProcessingActions.confirmCalculations({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.confirmCalculationsFailure({ error: 'Confirm failed' }));
    });

    it('should dispatch confirmCalculationsFailure with fallback message when error has no message', async () => {
      calculationsService.confirmCalculations.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.confirmCalculations$);
      actions$.next(FileProcessingActions.confirmCalculations({ fileId }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.confirmCalculationsFailure({ error: 'Failed to confirm calculations' })
      );
    });
  });

  describe('loadUsers$', () => {
    const mockUsers: User[] = [
      { userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' },
      { userId: 'u2', firstName: 'Bob', lastName: 'Jones', email: 'bob@example.com' },
    ];

    it('should dispatch loadUsersSuccess with returned users', async () => {
      usersService.getUsers.mockReturnValue(of(mockUsers));

      const resultPromise = firstValueFrom(effects.loadUsers$);
      actions$.next(FileProcessingActions.loadUsers());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadUsersSuccess({ users: mockUsers }));
      expect(usersService.getUsers).toHaveBeenCalledTimes(1);
    });

    it('should dispatch loadUsersFailure with error message when service throws an Error', async () => {
      usersService.getUsers.mockReturnValue(throwError(() => new Error('Network error')));

      const resultPromise = firstValueFrom(effects.loadUsers$);
      actions$.next(FileProcessingActions.loadUsers());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadUsersFailure({ error: 'Network error' }));
    });

    it('should dispatch loadUsersFailure with fallback message when error has no message', async () => {
      usersService.getUsers.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.loadUsers$);
      actions$.next(FileProcessingActions.loadUsers());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadUsersFailure({ error: 'Failed to load users' }));
    });

    it('should dispatch loadUsersFailure with fallback message when null is thrown', async () => {
      usersService.getUsers.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.loadUsers$);
      actions$.next(FileProcessingActions.loadUsers());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadUsersFailure({ error: 'Failed to load users' }));
    });
  });

  describe('deleteBusinessRule$', () => {
    const fileId = 'file-123';
    const targetField = 'UPC';
    const formula = 'CONCAT(A, B)';

    it('should dispatch deleteBusinessRuleSuccess on successful delete', async () => {
      calculationsService.deleteBusinessRule.mockReturnValue(of(void 0));

      const resultPromise = firstValueFrom(effects.deleteBusinessRule$);
      actions$.next(FileProcessingActions.deleteBusinessRule({ fileId, targetField, formula }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteBusinessRuleSuccess());
      expect(calculationsService.deleteBusinessRule).toHaveBeenCalledWith(fileId, targetField, formula);
    });

    it('should dispatch deleteBusinessRuleFailure with error message when service throws an Error', async () => {
      calculationsService.deleteBusinessRule.mockReturnValue(throwError(() => new Error('Delete failed')));

      const resultPromise = firstValueFrom(effects.deleteBusinessRule$);
      actions$.next(FileProcessingActions.deleteBusinessRule({ fileId, targetField, formula }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteBusinessRuleFailure({ error: 'Delete failed' }));
    });

    it('should dispatch deleteBusinessRuleFailure with fallback message when error has no message', async () => {
      calculationsService.deleteBusinessRule.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.deleteBusinessRule$);
      actions$.next(FileProcessingActions.deleteBusinessRule({ fileId, targetField, formula }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.deleteBusinessRuleFailure({ error: 'Failed to delete business rule' })
      );
    });

    it('should dispatch deleteBusinessRuleFailure with fallback message when null is thrown', async () => {
      calculationsService.deleteBusinessRule.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.deleteBusinessRule$);
      actions$.next(FileProcessingActions.deleteBusinessRule({ fileId, targetField, formula }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.deleteBusinessRuleFailure({ error: 'Failed to delete business rule' })
      );
    });
  });

  describe('validateFormula$', () => {
    const formula = 'A + B * C';
    const sourceFields = ['A', 'B', 'C'];

    it('should dispatch validateFormulaSuccess with isValid true when formula is valid', async () => {
      calculationsService.validateFormula.mockReturnValue(of({ isValid: true, errorMessage: null }));

      const resultPromise = firstValueFrom(effects.validateFormula$);
      actions$.next(FileProcessingActions.validateFormula({ formula, sourceFields }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.validateFormulaSuccess({ isValid: true, errorMessage: null }));
      expect(calculationsService.validateFormula).toHaveBeenCalledWith({ formula, sourceFields });
    });

    it('should dispatch validateFormulaSuccess with isValid false and error message when formula is invalid', async () => {
      calculationsService.validateFormula.mockReturnValue(of({ isValid: false, errorMessage: 'Unknown field: X' }));

      const resultPromise = firstValueFrom(effects.validateFormula$);
      actions$.next(FileProcessingActions.validateFormula({ formula, sourceFields }));
      const result = await resultPromise;

      expect(result).toEqual(
        FileProcessingActions.validateFormulaSuccess({ isValid: false, errorMessage: 'Unknown field: X' })
      );
    });

    it('should dispatch validateFormulaFailure with error message when service throws an Error', async () => {
      calculationsService.validateFormula.mockReturnValue(throwError(() => new Error('Service unavailable')));

      const resultPromise = firstValueFrom(effects.validateFormula$);
      actions$.next(FileProcessingActions.validateFormula({ formula, sourceFields }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.validateFormulaFailure({ error: 'Service unavailable' }));
    });

    it('should dispatch validateFormulaFailure with fallback message when error has no message', async () => {
      calculationsService.validateFormula.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.validateFormula$);
      actions$.next(FileProcessingActions.validateFormula({ formula, sourceFields }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.validateFormulaFailure({ error: 'Validation service unavailable' }));
    });

    it('should dispatch validateFormulaFailure with fallback message when null is thrown', async () => {
      calculationsService.validateFormula.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.validateFormula$);
      actions$.next(FileProcessingActions.validateFormula({ formula, sourceFields }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.validateFormulaFailure({ error: 'Validation service unavailable' }));
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Action } from '@ngrx/store';
import { firstValueFrom, of, Subject, throwError } from 'rxjs';

import { FileProcessingEffects } from './file-processing.effects';
import { FileUploadService } from '../services/file-upload/file-upload.service';
import { FileProcessingJobService } from '../services/file-processing-job/file-processing-job.service';
import * as FileProcessingActions from './file-processing.actions';
import {
  FileJob,
  FileUploadResponse,
  ManufacturerResponse,
} from '@hcworkspace/building-materials/file-processing/model';

describe('FileProcessingEffects', () => {
  let actions$: Subject<Action>;
  let effects: FileProcessingEffects;
  let fileUploadService: jest.Mocked<FileUploadService>;
  let fileProcessingJobService: jest.Mocked<FileProcessingJobService>;

  beforeEach(() => {
    actions$ = new Subject<Action>();

    const fileUploadServiceStub = {
      fileUpload: jest.fn(),
      fileDelete: jest.fn(),
      getManufacturers: jest.fn(),
      saveFileMetadata: jest.fn(),
    };

    const fileProcessingJobServiceStub = {
      getFiles: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        FileProcessingEffects,
        { provide: FileUploadService, useValue: fileUploadServiceStub },
        { provide: FileProcessingJobService, useValue: fileProcessingJobServiceStub },
        provideMockActions(() => actions$),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(FileProcessingEffects);
    fileUploadService = TestBed.inject(FileUploadService) as jest.Mocked<FileUploadService>;
    fileProcessingJobService = TestBed.inject(FileProcessingJobService) as jest.Mocked<FileProcessingJobService>;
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

    it('should dispatch uploadFileSuccess with the service response', async () => {
      const response: FileUploadResponse = { fileId: 'abc-123', status: 'Done' };
      fileUploadService.fileUpload.mockReturnValue(of(response));

      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.uploadFileSuccess({ response }));
      expect(fileUploadService.fileUpload).toHaveBeenCalledWith(expect.any(FormData));
    });

    it('should dispatch uploadFileFailure with the error message when an Error is thrown', async () => {
      fileUploadService.fileUpload.mockReturnValue(throwError(() => new Error('Network error')));

      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.uploadFileFailure({ error: 'Network error' }));
    });

    it('should dispatch uploadFileFailure with the fallback message when the error has no message', async () => {
      fileUploadService.fileUpload.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.uploadFileFailure({ error: 'Upload failed' }));
    });

    it('should dispatch uploadFileFailure with the fallback message when null is thrown', async () => {
      fileUploadService.fileUpload.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.uploadFileFailure({ error: 'Upload failed' }));
    });
  });

  describe('deleteFile$', () => {
    const id = 'abc-123';

    it('should dispatch deleteFileSuccess on a successful delete', async () => {
      fileUploadService.fileDelete.mockReturnValue(of(void 0));

      const resultPromise = firstValueFrom(effects.deleteFile$);
      actions$.next(FileProcessingActions.deleteFile({ id }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteFileSuccess());
      expect(fileUploadService.fileDelete).toHaveBeenCalledWith(id);
    });

    it('should dispatch deleteFileFailure with the error message when an Error is thrown', async () => {
      fileUploadService.fileDelete.mockReturnValue(throwError(() => new Error('Delete error')));

      const resultPromise = firstValueFrom(effects.deleteFile$);
      actions$.next(FileProcessingActions.deleteFile({ id }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteFileFailure({ error: 'Delete error' }));
    });

    it('should dispatch deleteFileFailure with the fallback message when the error has no message', async () => {
      fileUploadService.fileDelete.mockReturnValue(throwError(() => ({ code: 404 })));

      const resultPromise = firstValueFrom(effects.deleteFile$);
      actions$.next(FileProcessingActions.deleteFile({ id }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteFileFailure({ error: 'Delete failed' }));
    });

    it('should dispatch deleteFileFailure with the fallback message when null is thrown', async () => {
      fileUploadService.fileDelete.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.deleteFile$);
      actions$.next(FileProcessingActions.deleteFile({ id }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.deleteFileFailure({ error: 'Delete failed' }));
    });
  });

  describe('loadManufacturers$', () => {
    it('should dispatch loadManufacturersSuccess with the returned manufacturers', async () => {
      const manufacturers = [{ id: '1', name: 'Acme' }];
      const response: ManufacturerResponse = {
        items: manufacturers,
        itemCount: 1,
        pageNumber: 1,
        pageSize: 100,
        totalItems: 1,
        totalPages: 1,
      };
      fileUploadService.getManufacturers.mockReturnValue(of(response));

      const resultPromise = firstValueFrom(effects.loadManufacturers$);
      actions$.next(FileProcessingActions.loadManufacturers({ searchText: '' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadManufacturersSuccess({ manufacturers }));
    });

    it('should dispatch loadManufacturersFailure with the error message', async () => {
      fileUploadService.getManufacturers.mockReturnValue(throwError(() => new Error('Load failed')));

      const resultPromise = firstValueFrom(effects.loadManufacturers$);
      actions$.next(FileProcessingActions.loadManufacturers({ searchText: '' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadManufacturersFailure({ error: 'Load failed' }));
    });

    it('should dispatch loadManufacturersFailure with fallback message when error has no message', async () => {
      fileUploadService.getManufacturers.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.loadManufacturers$);
      actions$.next(FileProcessingActions.loadManufacturers({ searchText: '' }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.loadManufacturersFailure({ error: 'Failed to load manufacturers' }));
    });
  });

  describe('saveFileMetadata$', () => {
    const fileId = 'file-123';
    const metadata = { manufacturerId: '1', priceEffectiveAt: '2026-01-01', countries: ['US'], currency: 'USD' };

    it('should dispatch saveFileMetadataSuccess with the service response', async () => {
      const response = { fileId: '1', fileName: 'report.xlsx' } as FileJob;
      fileUploadService.saveFileMetadata.mockReturnValue(of(response));

      const resultPromise = firstValueFrom(effects.saveFileMetadata$);
      actions$.next(FileProcessingActions.saveFileMetadata({ fileId, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMetadataSuccess({ response }));
      expect(fileUploadService.saveFileMetadata).toHaveBeenCalledWith(fileId, metadata);
    });

    it('should dispatch saveFileMetadataFailure with the error message', async () => {
      fileUploadService.saveFileMetadata.mockReturnValue(throwError(() => new Error('Save failed')));

      const resultPromise = firstValueFrom(effects.saveFileMetadata$);
      actions$.next(FileProcessingActions.saveFileMetadata({ fileId, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMetadataFailure({ error: 'Save failed' }));
    });

    it('should dispatch saveFileMetadataFailure with fallback message when error has no message', async () => {
      fileUploadService.saveFileMetadata.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.saveFileMetadata$);
      actions$.next(FileProcessingActions.saveFileMetadata({ fileId, metadata }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.saveFileMetadataFailure({ error: 'Save file metadata failed' }));
    });
  });

  describe('getFiles$', () => {
    it('should dispatch getFilesSuccess with the returned files', async () => {
      const files: FileJob[] = [{ fileId: '1' } as FileJob];
      fileProcessingJobService.getFiles.mockReturnValue(of(files));

      const resultPromise = firstValueFrom(effects.getFiles$);
      actions$.next(FileProcessingActions.getFiles());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFilesSuccess({ files }));
      expect(fileProcessingJobService.getFiles).toHaveBeenCalled();
    });

    it('should dispatch getFilesFailure with the error message when an Error is thrown', async () => {
      fileProcessingJobService.getFiles.mockReturnValue(throwError(() => new Error('Network error')));

      const resultPromise = firstValueFrom(effects.getFiles$);
      actions$.next(FileProcessingActions.getFiles());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFilesFailure({ error: 'Network error' }));
    });

    it('should dispatch getFilesFailure with the fallback message when the error has no message', async () => {
      fileProcessingJobService.getFiles.mockReturnValue(throwError(() => ({ code: 500 })));

      const resultPromise = firstValueFrom(effects.getFiles$);
      actions$.next(FileProcessingActions.getFiles());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFilesFailure({ error: 'Failed to get files' }));
    });

    it('should dispatch getFilesFailure with the fallback message when null is thrown', async () => {
      fileProcessingJobService.getFiles.mockReturnValue(throwError(() => null));

      const resultPromise = firstValueFrom(effects.getFiles$);
      actions$.next(FileProcessingActions.getFiles());
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.getFilesFailure({ error: 'Failed to get files' }));
    });
  });
});

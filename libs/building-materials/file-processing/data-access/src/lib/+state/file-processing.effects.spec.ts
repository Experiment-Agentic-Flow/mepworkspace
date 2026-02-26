import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Action } from '@ngrx/store';
import { firstValueFrom, of, Subject, throwError } from 'rxjs';

import { FileProcessingEffects } from './file-processing.effects';
import { FileUploadService } from '../services/file-upload/file-upload.service';
import * as FileProcessingActions from './file-processing.actions';
import { FileUploadResponse } from '@hcworkspace/building-materials/file-processing/model';

describe('FileProcessingEffects', () => {
  let actions$: Subject<Action>;
  let effects: FileProcessingEffects;
  let fileUploadService: jest.Mocked<FileUploadService>;

  beforeEach(() => {
    actions$ = new Subject<Action>();

    const fileUploadServiceStub = {
      fileUpload: jest.fn(),
      fileDelete: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        FileProcessingEffects,
        { provide: FileUploadService, useValue: fileUploadServiceStub },
        provideMockActions(() => actions$),
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(FileProcessingEffects);
    fileUploadService = TestBed.inject(FileUploadService) as jest.Mocked<FileUploadService>;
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
      const response: FileUploadResponse = { id: '1', status: 'Done' };
      fileUploadService.fileUpload.mockReturnValue(of(response));

      const resultPromise = firstValueFrom(effects.uploadFile$);
      actions$.next(FileProcessingActions.uploadFile({ file }));
      const result = await resultPromise;

      expect(result).toEqual(FileProcessingActions.uploadFileSuccess({ response }));
      expect(fileUploadService.fileUpload).toHaveBeenCalledWith(file);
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
});

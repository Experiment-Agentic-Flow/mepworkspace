import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { QuickAddsAssistantUploadsEffects } from './uploads.effects';
import { QuickAddsAssistantUploadsFacade } from './uploads.facade';
import { Action, Store } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import { initialState, UPLOADS_FEATURE_KEY } from './uploads.reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { UploadsService } from '../services/uploads/uploads.service';
import { HttpResponse } from '@angular/common/http';
import { PaginatedFileUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

describe('UploadsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: QuickAddsAssistantUploadsEffects;
  let store: MockStore;
  let uploadsService: UploadsService;
  const mockedUploadsData = {
    items: [
      {
        id: 1,
        fileName: 'test.csv',
        uploadedAt: null,
        status: 'Failed',
        statusDetail: 'test',
        downloadUrl: 'test',
      },
    ],
    itemCount: 15,
    totalPages: 1,
    totalItems: 15,
    pageNumber: 1,
    pageSize: 15,
    loading: false,
  };

  const mockedResultUploadsData = {
    items: [
      {
        id: 1,
        fileNames: ['result1.csv', 'result2.csv'],
        uploadedAt: null,
        status: 'Completed',
        statusDetail: 'done',
        downloadUrl: 'result-download',
        isTrainingData: true,
      },
    ],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 15,
    loading: false,
  };

  beforeEach(() => {
    const quickAddsAssistantUploadsFacadeStub = {};
    const storeStub = {
      select() {},
    };

    actions$ = new ReplaySubject(1);

    const uploadsServiceStub: Partial<UploadsService> = {
      getFileUploads: jest.fn().mockReturnValue(of({})),
      getResultUploads: jest.fn().mockReturnValue(of({})),
      uploadFile: jest.fn().mockReturnValue(of({})),
      uploadResult: jest.fn().mockReturnValue(of({})),
      uploadFileToBlob: jest.fn().mockReturnValue(of({})),
      uploadMultipleFilesToBlob: jest.fn().mockReturnValue(of({})),
      pauseFileUpload: jest.fn().mockReturnValue(of({})),
      resumeFileUpload: jest.fn().mockReturnValue(of({})),
      cancelFileUpload: jest.fn().mockReturnValue(of({})),
      cancelResultUpload: jest.fn().mockReturnValue(of({})),
      generateAnalyticsReport: jest.fn().mockReturnValue(of({})),
      deleteFromTrainingData: jest.fn().mockReturnValue(of({})),
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        QuickAddsAssistantUploadsEffects,
        { provide: QuickAddsAssistantUploadsFacade, useFactory: () => quickAddsAssistantUploadsFacadeStub },
        { provide: UploadsService, useFactory: () => uploadsServiceStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
        provideMockStore({
          selectors: [
            {
              selector: UPLOADS_FEATURE_KEY,
              value: {},
            },
          ],
        }),
      ],
    });

    effects = TestBed.inject(QuickAddsAssistantUploadsEffects);
    uploadsService = TestBed.inject(UploadsService);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    const effects = TestBed.inject(QuickAddsAssistantUploadsEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch updateUploadsState action on initialization', () => {
      const result = effects.ngrxOnInitEffects();
      expect(result).toEqual({ type: UploadsActions.uploadsEffectsInit.type });
    });
  });

  describe('initEffect$', () => {
    it('should dispatch updateProjectsState with the restored state', () => {
      const currentState = {
        ...initialState,
        presetListsIndustries: ['testIndustry'],
      };

      const restoredState = {
        ...initialState,
        presetListsIndustries: ['testIndustry'],
      };

      jest.spyOn(effects['stateRestoreService'], 'restoreState').mockReturnValue(restoredState);

      jest.spyOn(store, 'select').mockReturnValue(of(currentState));

      let result: any;
      effects.initEffect$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.uploadsEffectsInit());

      expect(result).toEqual(UploadsActions.updateUploadsState({ restoredState }));
    });
  });

  describe('loadFileUploads$', () => {
    it('should call getFileUploads and dispatch loadFileUploadsSuccess', () => {
      const response = { body: mockedUploadsData } as HttpResponse<PaginatedFileUploads>;
      jest.spyOn(uploadsService, 'getFileUploads').mockReturnValue(of(response));
      let result: Action | null = null;
      effects.loadFileUploads$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.loadFileUploads({ pageSize: 15, pageNumber: 1 }));
      expect(uploadsService.getFileUploads).toHaveBeenCalledWith(15, 1);
      expect(result).toEqual(UploadsActions.loadFileUploadsSuccess({ uploads: mockedUploadsData }));
    });
    it('should dispatch loadFileUploadsSuccess with mockUploadsResponse if response.status === 204', () => {
      const mockUploadsResponse = {
        items: [],
        itemCount: 0,
        totalPages: 1,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 15,
      };
      const response = { status: 204 } as HttpResponse<PaginatedFileUploads>;
      jest.spyOn(uploadsService, 'getFileUploads').mockReturnValue(of(response));
      // Patch the effect to use mockUploadsResponse for this test
      (effects as any).mockUploadsResponse = mockUploadsResponse;
      let result: Action | null = null;
      effects.loadFileUploads$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.loadFileUploads({ pageSize: 15, pageNumber: 1 }));
      expect(result).toEqual(UploadsActions.loadFileUploadsSuccess({ uploads: mockUploadsResponse }));
    });
    it('should dispatch loadFileUploadsFailure on error', () => {
      const error = new Error('fail');
      jest.spyOn(uploadsService, 'getFileUploads').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.loadFileUploads$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.loadFileUploads({ pageSize: 15, pageNumber: 1 }));
      expect(result).toEqual(UploadsActions.loadFileUploadsFailure({ errorMessage: error }));
    });
  });

  describe('loadResultUploads$', () => {
    it('should call getResultUploads and dispatch loadResultUploadsSuccess', () => {
      const response = { body: mockedResultUploadsData } as HttpResponse<any>;
      jest.spyOn(uploadsService, 'getResultUploads').mockReturnValue(of(response));
      let result: Action | null = null;
      effects.loadResultUploads$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.loadResultUploads({ pageSize: 15, pageNumber: 1 }));
      expect(uploadsService.getResultUploads).toHaveBeenCalledWith(15, 1);
      expect(result).toEqual(UploadsActions.loadResultUploadsSuccess({ uploads: mockedResultUploadsData }));
    });
    it('should dispatch loadResultUploadsSuccess with mockResultUploadsResponse if response.status === 204', () => {
      const mockResultUploadsResponse = {
        items: [],
        itemCount: 0,
        totalPages: 1,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 15,
      };
      const response = { status: 204 } as HttpResponse<any>;
      jest.spyOn(uploadsService, 'getResultUploads').mockReturnValue(of(response));
      // Patch the effect to use mockResultUploadsResponse for this test
      (effects as any).mockResultUploadsResponse = mockResultUploadsResponse;
      let result: Action | null = null;
      effects.loadResultUploads$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.loadResultUploads({ pageSize: 15, pageNumber: 1 }));
      expect(result).toEqual(UploadsActions.loadResultUploadsSuccess({ uploads: mockResultUploadsResponse }));
    });
    it('should dispatch loadResultUploadsFailure on error', () => {
      const error = new Error('fail');
      jest.spyOn(uploadsService, 'getResultUploads').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.loadResultUploads$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.loadResultUploads({ pageSize: 15, pageNumber: 1 }));
      expect(result).toEqual(UploadsActions.loadResultUploadsFailure({ errorMessage: error }));
    });
  });

  describe('uploadFile$', () => {
    it('should call uploadFile and dispatch uploadFileSuccess and reloadFileUploadsGrid', (done) => {
      jest.spyOn(uploadsService, 'uploadFile').mockReturnValue(of({ uploadUrl: 'url' }));
      const emitted: Action[] = [];
      effects.uploadFile$.subscribe((action) => {
        emitted.push(action);
        if (emitted.length === 2) {
          expect(uploadsService.uploadFile).toHaveBeenCalled();
          expect(emitted[0]).toEqual(UploadsActions.uploadFileSuccess());
          expect(emitted[1]).toEqual(UploadsActions.reloadFileUploadsGrid());
          done();
        }
      });
      actions$.next(UploadsActions.uploadFile({ file: new File(['a'], 'a.txt') }));
    });
    it('should dispatch uploadFileFailure on error', () => {
      const error = new Error('fail');
      jest.spyOn(uploadsService, 'uploadFile').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.uploadFile$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.uploadFile({ file: new File(['a'], 'a.txt') }));
      expect(result).toEqual(UploadsActions.uploadFileFailure({ errorMessage: error.message }));
    });
  });

  describe('uploadResult$', () => {
    it('should call uploadResult and dispatch uploadResultSuccess and reloadResultUploadsGrid', (done) => {
      jest.spyOn(uploadsService, 'uploadResult').mockReturnValue(of({ uploadUrls: ['url'] }));
      const emitted: Action[] = [];
      effects.uploadResult$.subscribe((action) => {
        emitted.push(action);
        if (emitted.length === 2) {
          expect(uploadsService.uploadResult).toHaveBeenCalled();
          expect(emitted[0]).toEqual(UploadsActions.uploadResultSuccess());
          expect(emitted[1]).toEqual(UploadsActions.reloadResultUploadsGrid());
          done();
        }
      });
      actions$.next(UploadsActions.uploadResult({ files: [new File(['a'], 'a.txt')], isTrainingData: true }));
    });
    it('should dispatch uploadResultFailure on error', () => {
      const error = new Error('error');
      jest.spyOn(uploadsService, 'uploadResult').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.uploadResult$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.uploadResult({ files: [new File(['a'], 'a.txt')], isTrainingData: true }));
      expect(result).toEqual(UploadsActions.uploadResultFailure({ errorMessage: error.message }));
    });
  });

  describe('pauseFileUpload$', () => {
    it('should call pauseFileUpload and dispatch pauseFileUploadSuccess', () => {
      jest.spyOn(uploadsService, 'pauseFileUpload').mockReturnValue(of(void 0));
      let result: Action | null = null;
      effects.pauseFileUpload$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.pauseFileUpload({ fileUploadId: 1, fileName: 'file.txt' }));
      expect(uploadsService.pauseFileUpload).toHaveBeenCalledWith(1);
      expect(result).toEqual(UploadsActions.pauseFileUploadSuccess());
    });
    it('should dispatch pauseFileUploadFailure on error', () => {
      const error = new Error('error');
      jest.spyOn(uploadsService, 'pauseFileUpload').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.pauseFileUpload$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.pauseFileUpload({ fileUploadId: 1, fileName: 'file.txt' }));
      expect(result).toEqual(UploadsActions.pauseFileUploadFailure({ errorMessage: error }));
    });
  });

  describe('resumeFileUpload$', () => {
    it('should call resumeFileUpload and dispatch resumeFileUploadSuccess', () => {
      jest.spyOn(uploadsService, 'resumeFileUpload').mockReturnValue(of(void 0));
      let result: Action | null = null;
      effects.resumeFileUpload$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.resumeFileUpload({ fileUploadId: 1 }));
      expect(uploadsService.resumeFileUpload).toHaveBeenCalledWith(1);
      expect(result).toEqual(UploadsActions.resumeFileUploadSuccess());
    });
    it('should dispatch resumeFileUploadFailure on error', () => {
      const error = new Error('error');
      jest.spyOn(uploadsService, 'resumeFileUpload').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.resumeFileUpload$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.resumeFileUpload({ fileUploadId: 1 }));
      expect(result).toEqual(UploadsActions.resumeFileUploadFailure({ errorMessage: error }));
    });
  });

  describe('cancelFileUpload$', () => {
    it('should call cancelFileUpload and dispatch cancelFileUploadSuccess', () => {
      jest.spyOn(uploadsService, 'cancelFileUpload').mockReturnValue(of(void 0));
      let result: Action | null = null;
      effects.cancelFileUpload$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.cancelFileUpload({ fileUploadId: 1, fileName: 'file.txt' }));
      expect(uploadsService.cancelFileUpload).toHaveBeenCalledWith(1);
      expect(result).toEqual(UploadsActions.cancelFileUploadSuccess());
    });
    it('should dispatch cancelFileUploadFailure on error', () => {
      const error = new Error('error');
      jest.spyOn(uploadsService, 'cancelFileUpload').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.cancelFileUpload$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.cancelFileUpload({ fileUploadId: 1, fileName: 'file.txt' }));
      expect(result).toEqual(UploadsActions.cancelFileUploadFailure({ errorMessage: error }));
    });
  });

  describe('cancelResultUpload$', () => {
    it('should call cancelResultUpload and dispatch cancelResultUploadSuccess', () => {
      jest.spyOn(uploadsService, 'cancelResultUpload').mockReturnValue(of(void 0));
      let result: Action | null = null;
      effects.cancelResultUpload$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.cancelResultUpload({ resultUploadId: 1, fileName: 'file.txt' }));
      expect(uploadsService.cancelResultUpload).toHaveBeenCalledWith(1);
      expect(result).toEqual(UploadsActions.cancelResultUploadSuccess());
    });
    it('should dispatch cancelResultUploadFailure on error', () => {
      const error = new Error('error');
      jest.spyOn(uploadsService, 'cancelResultUpload').mockReturnValue(throwError(() => error));
      let result: Action | null = null;
      effects.cancelResultUpload$.subscribe((action) => (result = action));
      actions$.next(UploadsActions.cancelResultUpload({ resultUploadId: 1, fileName: 'file.txt' }));
      expect(result).toEqual(UploadsActions.cancelResultUploadFailure({ errorMessage: error }));
    });
  });
  describe('uploadFile$ catchError (uploadFileToBlob failure)', () => {
    it('should dispatch uploadFileFailure if uploadFileToBlob fails', (done) => {
      jest.spyOn(uploadsService, 'uploadFile').mockReturnValue(of({ uploadUrl: 'url' }));
      jest.spyOn(uploadsService, 'uploadFileToBlob').mockImplementation(() => Promise.reject(new Error('blob error')));
      const emitted: Action[] = [];
      effects.uploadFile$.subscribe((action) => {
        emitted.push(action);
        if (emitted.length === 1) {
          expect(emitted[0]).toEqual(UploadsActions.uploadFileFailure({ errorMessage: 'blob error' }));
          done();
        }
      });
      actions$.next(UploadsActions.uploadFile({ file: new File(['a'], 'a.txt') }));
    });
  });

  describe('uploadResult$ catchError (uploadMultipleFilesToBlob failure)', () => {
    it('should dispatch uploadResultFailure if uploadMultipleFilesToBlob fails', (done) => {
      jest.spyOn(uploadsService, 'uploadResult').mockReturnValue(of({ uploadUrls: ['url'] }));
      jest
        .spyOn(uploadsService, 'uploadMultipleFilesToBlob')
        .mockImplementation(() => Promise.reject(new Error('multi blob error')));
      const emitted: Action[] = [];
      effects.uploadResult$.subscribe((action) => {
        emitted.push(action);
        if (emitted.length === 1) {
          expect(emitted[0]).toEqual(UploadsActions.uploadResultFailure({ errorMessage: 'multi blob error' }));
          done();
        }
      });
      actions$.next(UploadsActions.uploadResult({ files: [new File(['a'], 'a.txt')], isTrainingData: true }));
    });
  });

  describe('generateAnalyticsReport$', () => {
    it('should call generateAnalyticsReport and dispatch generateAnalyticsReportSuccess', (done) => {
      const downloadUrl = 'http://test.com/report.xlsx';
      jest.spyOn(uploadsService, 'generateAnalyticsReport').mockReturnValue(of({ downloadUrl }));
      const emitted: Action[] = [];
      effects.generateAnalyticsReport$.subscribe((action) => {
        emitted.push(action);
        if (emitted.length === 1) {
          expect(uploadsService.generateAnalyticsReport).toHaveBeenCalledWith(['id1', 'id2']);
          expect(emitted[0]).toEqual(UploadsActions.generateAnalyticsReportSuccess({ downloadUrl }));
          done();
        }
      });
      actions$.next(UploadsActions.generateAnalyticsReport({ resultUploadIds: ['id1', 'id2'] }));
    });

    it('should dispatch generateAnalyticsReportFailure on error', (done) => {
      const error = new Error('fail');
      jest.spyOn(uploadsService, 'generateAnalyticsReport').mockReturnValue(throwError(() => error));
      effects.generateAnalyticsReport$.subscribe((action) => {
        expect(action).toEqual(UploadsActions.generateAnalyticsReportFailure({ errorMessage: error }));
        done();
      });
      actions$.next(UploadsActions.generateAnalyticsReport({ resultUploadIds: ['id1', 'id2'] }));
    });
  });

  describe('deleteFromTrainingData$', () => {
    it('should call deleteFromTrainingData and dispatch deleteFromTrainingDataSuccess', (done) => {
      jest.spyOn(uploadsService, 'deleteFromTrainingData').mockReturnValue(of(void 0));
      const emitted: Action[] = [];
      effects.deleteFromTrainingData$.subscribe((action) => {
        emitted.push(action);
        if (emitted.length === 1) {
          expect(uploadsService.deleteFromTrainingData).toHaveBeenCalledWith(1);
          expect(emitted[0]).toEqual(UploadsActions.deleteFromTrainingDataSuccess());
          done();
        }
      });
      actions$.next(UploadsActions.deleteFromTrainingData({ reportId: 1, reportName: 'report.csv' }));
    });

    it('should dispatch deleteFromTrainingDataFailure on error', (done) => {
      const error = new Error('fail');
      jest.spyOn(uploadsService, 'deleteFromTrainingData').mockReturnValue(throwError(() => error));
      effects.deleteFromTrainingData$.subscribe((action) => {
        expect(action).toEqual(UploadsActions.deleteFromTrainingDataFailure({ errorMessage: error }));
        done();
      });
      actions$.next(UploadsActions.deleteFromTrainingData({ reportId: 1, reportName: 'report.csv' }));
    });
  });
});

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
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { PaginatedUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

describe('HomePageEffects', () => {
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

  beforeEach(() => {
    const quickAddsAssistantUploadsFacadeStub = {};
    const storeStub = {
      select() {},
    };

    actions$ = new ReplaySubject(1);

    const uploadsServiceStub: Partial<UploadsService> = {
      getUploads: jest.fn().mockReturnValue(of({})),
      uploadCSVFile: jest.fn().mockReturnValue(of({})),
      uploadFileToBlob: jest.fn().mockReturnValue(of({})),
      pause: jest.fn().mockReturnValue(of({})),
      resume: jest.fn().mockReturnValue(of({})),
      cancel: jest.fn().mockReturnValue(of({})),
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

  describe('loadUploads$', () => {
    it('should fetch all uploads for the user and dispatch loadUploadsSuccess', () => {
      jest
        .spyOn(uploadsService, 'getUploads')
        .mockReturnValue(of({ body: mockedUploadsData } as HttpResponse<PaginatedUploads>));
      let result = null;
      effects.loadUploads$.subscribe((action) => (result = action));

      actions$.next(
        UploadsActions.loadUploads({
          pageSize: 2,
          pageNumber: 2,
        })
      );
      expect(uploadsService.getUploads).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        UploadsActions.loadUploadsSuccess({
          uploads: mockedUploadsData,
        })
      );
    });

    it('should return 204(NoContent) response and dispatch loadUploadsSuccess action', () => {
      const response = {
        status: 204,
        statusText: 'NoContent',
        ok: false,
        type: HttpEventType.Response,
      };

      const mockUploadsResponse = {
        items: [],
        itemCount: 0,
        totalPages: 1,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 15,
      } as PaginatedUploads;

      jest.spyOn(uploadsService, 'getUploads').mockReturnValue(of(response as HttpResponse<PaginatedUploads>));

      let result = null;
      effects.loadUploads$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.loadUploads({ pageNumber: 1, pageSize: 1 }));

      expect(uploadsService.getUploads).toHaveBeenCalledTimes(1);
      expect(result).toEqual(UploadsActions.loadUploadsSuccess({ uploads: mockUploadsResponse }));
    });

    it('should dispatch loadUploadsFailure action when error is thrown', () => {
      let result = null;
      const error = new Error('error');

      jest.spyOn(uploadsService, 'getUploads').mockReturnValue(throwError(() => error));

      effects.loadUploads$.subscribe((action) => (result = action));

      actions$.next(
        UploadsActions.loadUploads({
          pageSize: 2,
          pageNumber: 2,
        })
      );

      expect(uploadsService.getUploads).toHaveBeenCalledTimes(1);
      expect(result).toEqual(UploadsActions.loadUploadsFailure({ errorMessage: error }));
    });
  });

  describe('uploadCSVFile$', () => {
    it('should fetch all uploads for the user and dispatch uploadCSVFileSuccess', () => {
      const uploadUrl = 'test.csv';
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      jest.spyOn(uploadsService, 'uploadCSVFile').mockReturnValue(of({ uploadUrl }));

      let result = null;
      effects.uploadCSVFile$.subscribe((action) => (result = action));

      actions$.next(
        UploadsActions.uploadCSVFile({
          file,
        })
      );
      expect(uploadsService.uploadCSVFile).toHaveBeenCalledTimes(1);
      expect(result).toEqual(UploadsActions.reloadUploads());
    });

    it('should dispatch uploadCSVFileFailure if uploadCSVFile fails', () => {
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const error = new Error('upload failed');
      jest.spyOn(uploadsService, 'uploadCSVFile').mockReturnValue(throwError(() => error));

      let result: any;
      effects.uploadCSVFile$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.uploadCSVFile({ file }));

      expect(result).toEqual(UploadsActions.uploadCSVFileFailure({ errorMessage: error.message }));
    });

    it('should dispatch uploadCSVFileFailure if uploadFileToBlob fails', (done) => {
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const uploadUrl = 'upload-url';
      const error = new Error('blob upload failed');

      jest.spyOn(uploadsService, 'uploadCSVFile').mockReturnValue(of({ uploadUrl }));
      jest.spyOn(uploadsService, 'uploadFileToBlob').mockReturnValue(Promise.reject(error));

      const emittedActions: Action[] = [];

      effects.uploadCSVFile$.subscribe({
        next: (action) => {
          emittedActions.push(action);
          if (action.type === '[Uploads]  Upload CSV File Failure') {
            expect(action).toEqual(UploadsActions.uploadCSVFileFailure({ errorMessage: error.message }));
            done();
          }
        },
        error: done,
      });

      actions$.next(UploadsActions.uploadCSVFile({ file }));
    });
  });

  describe('pause$', () => {
    it('should call pause and dispatch pauseSuccess', () => {
      const fileUploadId = 1;
      const fileName = 'test';
      jest.spyOn(uploadsService, 'pause').mockReturnValue(of(void 0));

      let result: Action | null = null;
      effects.pause$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.pause({ fileUploadId, fileName }));

      expect(uploadsService.pause).toHaveBeenCalledTimes(1);
      expect(uploadsService.pause).toHaveBeenCalledWith(fileUploadId);
      expect(result).toEqual(UploadsActions.pauseSuccess());
    });

    it('should dispatch pauseFailure on error', () => {
      const fileUploadId = 1;
      const fileName = 'test';
      const error = 'pause failed';
      jest.spyOn(uploadsService, 'pause').mockReturnValue(throwError(() => error));

      let result: Action | null = null;
      effects.pause$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.pause({ fileUploadId, fileName }));

      expect(uploadsService.pause).toHaveBeenCalledTimes(1);
      expect(result).toEqual(UploadsActions.pauseFailure({ errorMessage: error }));
    });
  });

  describe('resume$', () => {
    it('should call resume and dispatch resumeSuccess', () => {
      const fileUploadId = 1;
      jest.spyOn(uploadsService, 'resume').mockReturnValue(of(void 0));

      let result: Action | null = null;
      effects.resume$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.resume({ fileUploadId }));

      expect(uploadsService.resume).toHaveBeenCalledTimes(1);
      expect(uploadsService.resume).toHaveBeenCalledWith(fileUploadId);
      expect(result).toEqual(UploadsActions.resumeSuccess());
    });

    it('should dispatch resumeFailure on error', () => {
      const fileUploadId = 1;
      const error = 'resume failed';
      jest.spyOn(uploadsService, 'resume').mockReturnValue(throwError(() => error));

      let result: Action | null = null;
      effects.resume$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.resume({ fileUploadId }));

      expect(uploadsService.resume).toHaveBeenCalledTimes(1);
      expect(result).toEqual(UploadsActions.resumeFailure({ errorMessage: error }));
    });
  });

  describe('cancel$', () => {
    it('should call cancel and dispatch cancelSuccess', () => {
      const fileUploadId = 1;
      const fileName = 'test';
      jest.spyOn(uploadsService, 'cancel').mockReturnValue(of(void 0));

      let result: Action | null = null;
      effects.cancel$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.cancel({ fileUploadId, fileName }));

      expect(uploadsService.cancel).toHaveBeenCalledTimes(1);
      expect(uploadsService.cancel).toHaveBeenCalledWith(fileUploadId);
      expect(result).toEqual(UploadsActions.cancelSuccess());
    });

    it('should dispatch cancelFailure on error', () => {
      const fileUploadId = 1;
      const fileName = 'test';
      const error = 'cancel failed';
      jest.spyOn(uploadsService, 'cancel').mockReturnValue(throwError(() => error));

      let result: Action | null = null;
      effects.cancel$.subscribe((action) => (result = action));

      actions$.next(UploadsActions.cancel({ fileUploadId, fileName }));

      expect(uploadsService.cancel).toHaveBeenCalledTimes(1);
      expect(result).toEqual(UploadsActions.cancelFailure({ errorMessage: error }));
    });
  });
});

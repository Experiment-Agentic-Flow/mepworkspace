import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { Vendorweb3dDownloadFilesEffects } from './download-files.effects';
import { Vendorweb3dDownloadFilesFacade } from './download-files.facade';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import * as DownloadFilesActions from './download-files.actions';
import {
  DOWNLOAD_HISTORY_PAGINATED_OBJECT,
  FileDownloadParams,
  MOCK_DOWNLOAD_FILES,
} from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadService } from '../../services/download/download.service';
import { Action, Store } from '@ngrx/store';
import { FittingIssuesService } from '../../services/fitting-issues/fitting-issues.service';

describe('DownloadFilesEffects', () => {
  let actions$: ReplaySubject<
    | { pageSize: number; pageNumber: number }
    | { params: void | FileDownloadParams[] }
    | Action<'[DownloadCSV] Download CSV'>
    | Action<'[DownloadHistory] Report Fitting Issue'>
  >;

  let effects: Vendorweb3dDownloadFilesEffects;
  let downloadService: DownloadService;
  let fittingIssuesService: FittingIssuesService;

  beforeEach(() => {
    const mockDownloadFilesFacade = {
      clearDownloadsHistory: jest.fn(),
    };
    actions$ = new ReplaySubject(1);

    const downloadServiceStub: Partial<DownloadService> = {
      getDownloadHistory: jest.fn().mockReturnValue(of([])),
      downloadFiles: jest.fn().mockReturnValue(of([])),
      downloadCSV: jest.fn().mockReturnValue(of('')),
    };

    const fittingIssuesServiceStub: Partial<FittingIssuesService> = {
      reportFittingIssue: jest.fn().mockReturnValue(of({})),
    };

    const storeStub = {
      select() {},
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        Vendorweb3dDownloadFilesEffects,
        { provide: Vendorweb3dDownloadFilesFacade, useFactory: () => mockDownloadFilesFacade },
        { provide: CONTENT_BASE_URI, useFactory: () => 'https://cloud.dev.api.trimblecloud.com' },
        { provide: DownloadService, useFactory: () => downloadServiceStub },
        { provide: FittingIssuesService, useFactory: () => fittingIssuesServiceStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dDownloadFilesEffects);
    downloadService = TestBed.inject(DownloadService);
    fittingIssuesService = TestBed.inject(FittingIssuesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    const effects = TestBed.inject(Vendorweb3dDownloadFilesEffects);
    expect(effects).toBeTruthy();
  });

  describe('ngrxOnInitEffects', () => {
    it('should dispatch downloadsEffectsInit action', () => {
      const action = effects.ngrxOnInitEffects();
      expect(action).toEqual({ type: DownloadFilesActions.downloadsEffectsInit.type });
    });
  });

  describe('loadDownloadHistory$', () => {
    it('should dispatch loadDownloadHistorySuccess on successful download history load', () => {
      jest.spyOn(downloadService, 'getDownloadHistory').mockReturnValue(of(DOWNLOAD_HISTORY_PAGINATED_OBJECT));

      effects.loadDownloadHistory$.subscribe((action) => {
        expect(action).toEqual(
          DownloadFilesActions.loadDownloadHistorySuccess({
            downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
          })
        );
        expect(downloadService.getDownloadHistory).toHaveBeenCalledTimes(1);
      });

      actions$.next(DownloadFilesActions.loadDownloadHistory({ pageSize: 10, pageNumber: 1 }));
    });

    it('should dispatch loadDownloadHistoryFailure on error', () => {
      const errorMessage = 'Error loading download history';
      jest.spyOn(downloadService, 'getDownloadHistory').mockReturnValue(throwError(errorMessage));

      effects.loadDownloadHistory$.subscribe((action) => {
        expect(action).toEqual(DownloadFilesActions.loadDownloadHistoryFailure({ errorMessage }));
        expect(downloadService.getDownloadHistory).toHaveBeenCalledTimes(1);
      });

      actions$.next(DownloadFilesActions.loadDownloadHistory({ pageSize: 10, pageNumber: 1 }));
    });
  });

  describe('downloadFilesSuccess$', () => {
    it('should fetch all download files for the user and dispatch downloadFilesSuccess', () => {
      jest.spyOn(downloadService, 'downloadFiles').mockReturnValue(of(MOCK_DOWNLOAD_FILES));
      const params = [{ productId: 1, fileTypes: ['itm'] }];
      const challenge = 'jbereuvuio388483u93u4t0innorbinrb';
      let result;
      effects.downloadFiles$.subscribe((action) => (result = action));

      actions$.next(DownloadFilesActions.downloadFiles({ params, challenge }));

      expect(downloadService.downloadFiles).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DownloadFilesActions.downloadFilesSuccess({ downloadFiles: MOCK_DOWNLOAD_FILES }));
    });

    it('should return 204(NoContent) response and dispatch downloadFilesSuccess action', () => {
      jest.spyOn(downloadService, 'downloadFiles').mockReturnValue(of(MOCK_DOWNLOAD_FILES));
      const params = [{ productId: 1, fileTypes: ['itm'] }];
      const challenge = 'jbereuvuio388483u93u4t0innorbinrb';
      let result;
      effects.downloadFiles$.subscribe((action) => (result = action));

      actions$.next(DownloadFilesActions.downloadFiles({ params, challenge }));

      expect(downloadService.downloadFiles).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DownloadFilesActions.downloadFilesSuccess({ downloadFiles: MOCK_DOWNLOAD_FILES }));
    });
  });

  describe('downloadCSVSuccess$', () => {
    it('should fetch csv for the user and dispatch downloadCSVSuccess', () => {
      jest.spyOn(downloadService, 'downloadCSV').mockReturnValue(of(''));
      let result;
      effects.downloadCSV$.subscribe((action) => (result = action));

      actions$.next(DownloadFilesActions.downloadCSV());

      expect(downloadService.downloadCSV).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DownloadFilesActions.downloadCSVSuccess({ text: '' }));
    });

    it('should dispatch downloadCSVFailure on error', () => {
      const errorMessage = 'Error loading download csv';
      jest.spyOn(downloadService, 'downloadCSV').mockReturnValue(throwError(errorMessage));

      effects.downloadCSV$.subscribe((action) => {
        expect(action).toEqual(DownloadFilesActions.downloadCSVFailure({ errorMessage }));
        expect(downloadService.downloadCSV).toHaveBeenCalledTimes(1);
      });

      actions$.next(DownloadFilesActions.downloadCSV());
    });
  });

  describe('reportFittingIssue$', () => {
    it('should call reportFittingIssue and dispatch reportFittingIssueSuccess', () => {
      const formData = new FormData();
      jest.spyOn(fittingIssuesService, 'reportFittingIssue').mockReturnValue(of());

      actions$.next(DownloadFilesActions.reportFittingIssue({ formData }));

      effects.reportFittingIssue$.subscribe((action) => {
        expect(fittingIssuesService.reportFittingIssue).toHaveBeenCalledWith(formData);
        expect(action).toEqual(DownloadFilesActions.reportFittingIssueSuccess());
      });
    });
  });
});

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
  PRODUCT_DETAILS_MOCK,
} from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadService } from '../../services/download/download.service';
import { Action, Store } from '@ngrx/store';
import { ProductDetailsService } from '../../..';

describe('DownloadFilesEffects', () => {
  let actions$: ReplaySubject<
    | { pageSize: number; pageNumber: number }
    | { params: void | FileDownloadParams[] }
    | Action<'[DownloadCSV] Download CSV'>
    | Action<'[fetchLatestProductImage] Fetch Latest Product Image'>
  >;

  let effects: Vendorweb3dDownloadFilesEffects;
  let downloadService: DownloadService;
  let productDetailsService: ProductDetailsService;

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

    const productDetailsServiceStub: Partial<ProductDetailsService> = {
      getProductDetails: jest.fn().mockReturnValue(of({})),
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
        { provide: ProductDetailsService, useFactory: () => productDetailsServiceStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(Vendorweb3dDownloadFilesEffects);
    downloadService = TestBed.inject(DownloadService);
    productDetailsService = TestBed.inject(ProductDetailsService);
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

  describe('downloadFiles$', () => {
    const challenge = 'jbereuvuio388483u93u4t0innorbinrb';
    const params = [{ productId: 1, items: [{ fileType: 'itm', applicationVersion: null }] }];

    it('should fetch all download files for the user and dispatch downloadFilesSuccess', () => {
      jest.spyOn(downloadService, 'downloadFiles').mockReturnValue(of(MOCK_DOWNLOAD_FILES));
      let result;
      effects.downloadFiles$.subscribe((action) => (result = action));

      actions$.next(DownloadFilesActions.downloadFiles({ params, challenge }));

      expect(downloadService.downloadFiles).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DownloadFilesActions.downloadFilesSuccess({ downloadFiles: MOCK_DOWNLOAD_FILES }));
    });

    it('should return 204(NoContent) response and dispatch downloadFilesSuccess action', () => {
      jest.spyOn(downloadService, 'downloadFiles').mockReturnValue(of(MOCK_DOWNLOAD_FILES));
      let result;
      effects.downloadFiles$.subscribe((action) => (result = action));

      actions$.next(DownloadFilesActions.downloadFiles({ params, challenge }));

      expect(downloadService.downloadFiles).toHaveBeenCalledTimes(1);
      expect(result).toEqual(DownloadFilesActions.downloadFilesSuccess({ downloadFiles: MOCK_DOWNLOAD_FILES }));
    });

    it('should dispatch downloadFilesFailure on error', () => {
      const errorMessage = 'Error loading download history';
      jest.spyOn(downloadService, 'downloadFiles').mockReturnValue(throwError(errorMessage));

      effects.downloadFiles$.subscribe((action) => {
        expect(action).toEqual(DownloadFilesActions.downloadFilesFailure({ errorMessage }));
        expect(downloadService.downloadFiles).toHaveBeenCalledTimes(1);
      });

      actions$.next(DownloadFilesActions.downloadFiles({ params, challenge }));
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

  describe('fetchLatestProductImage$', () => {
    it('should fetch latest product image and dispatch fetchLatestProductImageSuccess', () => {
      const productId = 1;
      jest.spyOn(productDetailsService, 'getProductDetails').mockReturnValue(of(PRODUCT_DETAILS_MOCK));
      let result;
      effects.fetchLatestProductImage$.subscribe((action) => (result = action));

      actions$.next(DownloadFilesActions.fetchLatestProductImage({ productId }));

      expect(productDetailsService.getProductDetails).toHaveBeenCalledTimes(1);
      expect(result).toEqual(
        DownloadFilesActions.fetchLatestProductImageSuccess({ productDetails: PRODUCT_DETAILS_MOCK })
      );
    });
    it('should dispatch fetchLatestProductImageFailure on error', () => {
      const productId = 1;
      const errorMessage = 'Error loading product image';
      jest.spyOn(productDetailsService, 'getProductDetails').mockReturnValue(throwError(errorMessage));

      effects.fetchLatestProductImage$.subscribe((action) => {
        expect(action).toEqual(DownloadFilesActions.fetchLatestProductImageFailure({ errorMessage }));
        expect(productDetailsService.getProductDetails).toHaveBeenCalledTimes(1);
      });

      actions$.next(DownloadFilesActions.fetchLatestProductImage({ productId }));
    });
  });
});

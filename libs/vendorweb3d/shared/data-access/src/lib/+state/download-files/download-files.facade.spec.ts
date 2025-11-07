import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dDownloadFilesFacade } from './download-files.facade';
import * as DownloadFilesActions from './download-files.actions';
import { DownloadFilesPartialState } from './download-files.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  DownloadScreenType,
  MOCK_RECORD_COUNT,
  MOCK_START_INDEX,
  ProductDetailsFile,
} from '@hcworkspace/vendorweb3d/shared/model';

describe('DownloadFilesFacade', () => {
  let actions$: ReplaySubject<number>;
  let store: MockStore<DownloadFilesPartialState>;
  let downloadFilesFacade: Vendorweb3dDownloadFilesFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dDownloadFilesFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<DownloadFilesPartialState>;
    downloadFilesFacade = TestBed.inject(Vendorweb3dDownloadFilesFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('General', () => {
    it('should be created', () => {
      expect(downloadFilesFacade).toBeTruthy();
    });
  });

  describe('Download', () => {
    it('should dispatch addDownloads action', () => {
      const productFiles: ProductDetailsFile[] = [
        { id: '1', fileName: 'file1', fileType: '', image: '', applicationVersion: null },
      ];
      downloadFilesFacade.addDownloads(productFiles, DownloadScreenType.DownloadPopup);
      expect(store.dispatch).toHaveBeenCalledWith(
        DownloadFilesActions.addDownloads({
          productFiles,
          screenType: DownloadScreenType.DownloadPopup,
          addedItemsCount: productFiles.length,
        })
      );
    });

    it('should dispatch removeDownload action', () => {
      const productFileId = '1';
      downloadFilesFacade.removeDownload(productFileId);
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.removeDownload({ productFileId }));
    });

    it('should dispatch clearDownloadsList action', () => {
      downloadFilesFacade.clearDownloadsList();
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.clearDownloadsList());
    });

    it('should dispatch loadDownloadHistory action', () => {
      downloadFilesFacade.loadDownloadHistory(MOCK_RECORD_COUNT, MOCK_START_INDEX);
      expect(store.dispatch).toHaveBeenCalledWith(
        DownloadFilesActions.loadDownloadHistory({ pageSize: MOCK_RECORD_COUNT, pageNumber: MOCK_START_INDEX })
      );
    });

    it('should dispatch clearDownloadFiles action', () => {
      downloadFilesFacade.clearDownloadFiles();
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.clearDownloadFiles());
    });

    it('should dispatch clearDownloadsHistory action', () => {
      downloadFilesFacade.clearDownloadsHistory();
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.clearDownloadsHistory());
    });

    it('should dispatch downloadFiles action', () => {
      const params = [{ productId: 1, items: [{ fileType: 'itm', applicationVersion: null }] }];
      const challenge = 'jbereuvuio388483u93u4t0innorbinrb';
      downloadFilesFacade.downloadFiles(params, challenge);
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.downloadFiles({ params, challenge }));
    });

    it('should dispatch downloadCSV action', () => {
      downloadFilesFacade.downloadCSV();
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.downloadCSV());
    });

    it('should dispatch clearDownloadCSV action', () => {
      downloadFilesFacade.clearDownloadCSV();
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.clearDownloadCSV());
    });

    it('should dispatch routePopupDoNotShow action', () => {
      const routePopupDoNotShow = true;
      downloadFilesFacade.routePopupDoNotShow(routePopupDoNotShow);
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.routePopupDoNotShow({ routePopupDoNotShow }));
    });

    it('should dispatch applicationVersion action', () => {
      const applicationVersion = 2025;
      downloadFilesFacade.applicationVersion(applicationVersion);
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.applicationVersion({ applicationVersion }));
    });

    it('should dispatch fetchLatestProductImage action', () => {
      const productId = 1;
      downloadFilesFacade.fetchLatestProductImage(productId);
      expect(store.dispatch).toHaveBeenCalledWith(DownloadFilesActions.fetchLatestProductImage({ productId }));
    });
  });
});

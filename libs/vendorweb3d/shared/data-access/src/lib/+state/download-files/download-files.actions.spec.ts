import * as DownloadFilesActions from './download-files.actions';
import { DownloadFile, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';

describe('DownloadFilesActions Actions', () => {
  it('should addDownloads action with payload', () => {
    const productFiles: ProductDetailsFile[] = [
      { id: '1', fileName: 'file1', fileType: '', image: '', applicationVersion: null },
      { id: '2', fileName: 'file2', fileType: '', image: '', applicationVersion: null },
    ];
    const action = DownloadFilesActions.addDownloads({ productFiles, screenType: '', addedItemsCount: null });
    expect(action.type).toBe('[Downloads] Add Download');
    expect(action.productFiles).toEqual(productFiles);
  });

  it('should removeDownload action with payload', () => {
    const productFileId = '1';
    const action = DownloadFilesActions.removeDownload({ productFileId });
    expect(action.type).toBe('[Downloads] Remove Download');
    expect(action.productFileId).toEqual(productFileId);
  });

  it('should clearDownloadsList action', () => {
    const action = DownloadFilesActions.clearDownloadsList();
    expect(action.type).toBe('[Downloads] Clear Downloads List');
  });

  it('should create downloadFiles action with payload', () => {
    const params = [
      { 
        productId: 1, 
        files: [
          {
            id: 'file1',
            productId: 1,
            fileName: 'File 1',
            image: 'Image 1',
            fileType: 'itm',
            applicationVersion: null,
          },
        ]
      }
    ];
    const challenge = 'jbereuvuio388483u93u4t0innorbinrb';
    const action = DownloadFilesActions.downloadFiles({ params, challenge });
    expect(action.type).toBe('[DownloadFiles] Download Files');
    expect(action.params).toEqual(params);
  });

  it('should create downloadFilesSuccess action with payload', () => {
    const downloadFiles = [
      {
        productId: 1,
        path: '',
        downloadPath: { 
          advanced: '', 
          basic: '' 
        },
        fileDownloads: [
          {
            downloadUrl: '',
            fileName: 'File 1',
            image: 'Image 1',
            fileType: 'itm',
            applicationVersion: null,
          },
        ]
      } as DownloadFile,
    ];
    const action = DownloadFilesActions.downloadFilesSuccess({ downloadFiles });
    expect(action.type).toBe('[DownloadFiles] Download Files Success');
    expect(action.downloadFiles).toEqual(downloadFiles);
  });

  it('should create downloadFilesFailure action with payload', () => {
    const errorMessage = 'Error downloading files';
    const action = DownloadFilesActions.downloadFilesFailure({ errorMessage });
    expect(action.type).toBe('[DownloadFiles] Download Files Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create clearDownloadFiles action', () => {
    const action = DownloadFilesActions.clearDownloadFiles();
    expect(action.type).toBe('[DownloadFiles] Clear Download Files');
  });

  it('should create clearDownloadsHistory action', () => {
    const action = DownloadFilesActions.clearDownloadsHistory();
    expect(action.type).toBe('[Downloads] Clear Downloads History');
  });

  it('should create downloadCSV action', () => {
    const action = DownloadFilesActions.downloadCSV();
    expect(action.type).toBe('[DownloadCSV] Download CSV');
  });

  it('should create downloadCSVSuccess action with payload', () => {
    const text = '';
    const action = DownloadFilesActions.downloadCSVSuccess({ text });
    expect(action.type).toBe('[DownloadCSV] Download CSV Success');
    expect(action.text).toEqual(text);
  });

  it('should create downloadCSVFailure action with payload', () => {
    const errorMessage = 'Error loading data';
    const action = DownloadFilesActions.downloadCSVFailure({ errorMessage });
    expect(action.type).toBe('[DownloadCSV] Download CSV Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create clearDownloadCSV action', () => {
    const action = DownloadFilesActions.clearDownloadCSV();
    expect(action.type).toBe('[ClearDownloadCSV] Clear Download CSV');
  });

  it('should create downloadsEffectsInit action', () => {
    const action = DownloadFilesActions.downloadsEffectsInit();
    expect(action.type).toBe('[Downloads] Init');
  });

  it('should create routePopupDoNotShow action', () => {
    const routePopupDoNotShow = true;
    const action = DownloadFilesActions.routePopupDoNotShow({ routePopupDoNotShow });
    expect(action.type).toBe('[Route Popup] Route Popup Do Not Show Again');
  });

  it('should create applicationVersion action', () => {
    const applicationVersion = 2025;
    const action = DownloadFilesActions.applicationVersion({ applicationVersion });
    expect(action.type).toBe('[ApplicationVersion] Set Application Version');
  });

  it('should create fetchLatestProductImage action with payload', () => {
    const productId = 123;
    const action = DownloadFilesActions.fetchLatestProductImage({ productId });
    expect(action.type).toBe('[fetchLatestProductImage] Fetch Latest Product Image');
    expect(action.productId).toBe(productId);
  });
});
